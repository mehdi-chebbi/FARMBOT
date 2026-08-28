import os

from openai import OpenAI
from app.core.config import settings
from app.core.logger import logger
from app.utils.image_base64 import encode_image
from app.utils.plant_dataset import build_llm_text_payload
from app.utils.roles import description_for_post
from app.utils.conversation_store import get_recent_turns, append_turn, set_summary
from app.utils.disease_matcher import find_disease



class PlantAnalysisError(RuntimeError):
    pass


class PlantHealthAnalyzer:
    def __init__(self):
        headers = {"X-Title": settings.OPENROUTER_APP_NAME}
        if settings.OPENROUTER_APP_URL:
            headers["HTTP-Referer"] = settings.OPENROUTER_APP_URL
        self.client = OpenAI(
            api_key=settings.OPENROUTER_API_KEY,
            base_url=settings.OPENROUTER_BASE_URL,
            default_headers=headers,
        )
        self.model = settings.OPENROUTER_VISION_MODEL
        self.found_disease = None

    def _build_user_message(
        self,
        upload_image: str = None,
        user_text: str = None,
        crop_type: str = None,
        growth_stage: str = None,
        air_temperature: float = None,
        humidity: float = None,
        data_plantes : str = None,

    ):
        
        parts = []
        if crop_type: parts.append(f"Crop type: {crop_type}")
        if growth_stage: parts.append(f"Growth stage: {growth_stage}")
        if air_temperature is not None: parts.append(f"Air temperature: {air_temperature}°C")
        if humidity is not None: parts.append(f"Humidity: {humidity}%")
        if user_text: parts.append(user_text)
        if data_plantes : parts.append(f"Dataset Source Data Plante :{data_plantes}")

        user_message = []
        if parts:
            user_message.append({"type": "text", "text": "\n".join(parts)})
        if upload_image:
            base64_image = encode_image(upload_image)
            extension = os.path.splitext(upload_image)[1].lower()
            media_type = {
                ".png": "image/png",
                ".webp": "image/webp",
                ".gif": "image/gif",
            }.get(extension, "image/jpeg")
            user_message.append({
                "type": "image_url",
                "image_url": {"url": f"data:{media_type};base64,{base64_image}"},
            })
        return user_message

    def _summarize_memory(self, prior_summary: str, last_user: str, last_assistant: str) -> str:
        """
        Short rolling summary so we don't have to resend images.
        """
        system = "You maintain a concise memory for a plant-health chat. Keep <120 words. Track: current diagnosis/hypothesis, reasons (symptoms), suggested actions, and any key parameters. Update the prior summary with the newest turn."
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": [
                {"type": "text", "text": f"Prior summary (may be empty): {prior_summary or 'N/A'}\n"
                                         f"Latest user: {last_user or 'N/A'}\n"
                                         f"Latest assistant: {last_assistant or 'N/A'}"}
            ]}
        ]
        comp = self.client.chat.completions.create(
            model=settings.OPENROUTER_TEXT_MODEL,
            messages=messages,
            temperature=0.2,
            max_tokens=150,
            top_p=1,
            stream=False,
            extra_body={"reasoning": {"effort": "none"}},
        )
        return comp.choices[0].message.content.strip()

    def analyze_plant(
        self,
        session_id: str,
        user_id: str,
        upload_image: str = None,
        user_text: str = None,
        crop_type: str = None,
        growth_stage: str = None,
        air_temperature: float = None,
        humidity: float = None,
        history_k: int = 8,
        role : str = None
    ) -> str:
        logger.info("Starting plant health analysis process...")

        if not upload_image and not user_text:
            raise ValueError("No user input provided (text or image required).")
        

        role_utlisateur = description_for_post(role)
        logger.info(f"User connected with role: '{role}' | Crop type: '{crop_type}'")

        
        SYSTEM_PROMPT = (
            "You are a professional plant health advisor and agronomy expert. "
            f"{role_utlisateur}"
            "You analyze either plant images or text questions to assess plant health and provide predictions. "
            "When an image is provided, examine it for signs of disease, pests, or deficiencies. Describe if the plant is healthy or not, "
            "and explain your reasoning based on symptom location (leaf, stem, fruit), shape, and color of spots. "
            "When text is provided, understand the user's concerns and respond accordingly with diagnosis, care tips, or predictive insights. "
            "If both image and context (text) are available, combine both for a more accurate and helpful response. "
            "For predictions, use inputs like crop type, growth stage (Phase 1 to 4), air temperature, and humidity to inform your insights. "
            "If unsure, recommend monitoring or further lab testing. Always be concise, accurate, and helpful."
            "NB: If the user asks about anything outside the agricultural domain, just say that you don’t know, explain that you are only an assistant for agriculture and nothing else in one pargraphe please, and answer only for the questions related to that domain."
            "IMPORTANT: All information provided in your answers — including disease name, description, and recommendations — must come strictly from the 'Dataset Source Data Plante' that will be provided to you. "
            "Do NOT invent diseases, do NOT provide general advice, and do NOT generate any recommendation unless it exists in the data. "
            "If the disease is not found in the provided data, clearly state that you don’t know and that this specific disease is not covered in the current knowledge base."
            "do not every give any informations about any disses or plante is not from your dataset ever just says that you don't know contact the admin to add this disses or something like this but do not give any suggest about anything not in the disses of your dataset source gived in the context"
            "dont give information of the disses in the dataset just when he asked you about them don't display them in your answer directly without he asked you"
        )

   
        plant_slice_text = build_llm_text_payload(crop_type)

        # --- 1) Rehydrate memory
        memory = get_recent_turns(session_id, k=history_k)
        summary = memory.get("summary")
        prior_turns = memory.get("turns", [])

        # --- 2) Build the message list with system, optional summary, last turns, and current user input
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]

        if summary:
            messages.append({"role": "system", "content": f"Conversation summary so far: {summary}"})


        for t in prior_turns:
            if t.get("user"):
                messages.append({"role": "user", "content": [{"type": "text", "text": t["user"]}]})
            if t.get("assistant"):
                messages.append({"role": "assistant", "content": t["assistant"]})

        current_user_message = self._build_user_message(
            upload_image=upload_image,
            user_text=user_text,
            crop_type=crop_type,
            growth_stage=growth_stage,
            air_temperature=air_temperature,
            humidity=humidity,
            data_plantes=plant_slice_text
        )

        messages.append({"role": "user", "content": current_user_message})

        # --- 3) Call the VLM
        completion = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.5,
            max_tokens=800,
            top_p=1,
            stream=False,
            extra_body={"reasoning": {"effort": "none"}},
        )

        result = completion.choices[0].message.content or ""

        if upload_image:
            self.found_disease = find_disease(crop_type, result)
            logger.info(f"This is the found disease: {self.found_disease}")


        # Get token usage
        tokens = getattr(completion, "usage", None)

        # --- 4) Persist this turn and update the rolling summary
        params = {
            "crop_type": crop_type,
            "growth_stage": growth_stage,
            "air_temperature": air_temperature,
            "humidity": humidity,
        }
        append_turn(
            session_id=session_id,
            user_id=user_id,
            user_text=user_text,
            assistant_text=result,
            params=params,
            image_path=upload_image,
            role=role
        )

        try:
            new_summary = self._summarize_memory(prior_summary=summary, last_user=user_text, last_assistant=result)
            set_summary(session_id, new_summary)
        except Exception as se:
            logger.warning(f"Memory summarization failed (non-fatal): {se}")


        if tokens:
            logger.info(
                "Token usage - Prompt: %s, Completion: %s, Total: %s",
                getattr(tokens, "prompt_tokens", None),
                getattr(tokens, "completion_tokens", None),
                getattr(tokens, "total_tokens", None),
            )

        logger.info("Plant analysis completed successfully.")

        
        return result, self.found_disease
