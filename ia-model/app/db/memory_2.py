# from datetime import datetime
# from typing import Optional, Dict, Any
# from pymongo import ReturnDocument
# from pymongo.collection import Collection
# from app.db.mongo_client import db


# TABLE_NAME = "plant_conversations"
# CONVOS: Collection = db.get_collection(TABLE_NAME)

# def get_recent_turns(session_id: str, k: int = 8) -> Dict[str, Any]:
#     """
#     Returns {"summary": str|None, "turns": [{"user": str, "assistant": str, "ts": ...}, ...]}
#     Only last k turns are returned.
#     """
#     doc = CONVOS.find_one({"_id": session_id}, {"turns": {"$slice": -k}, "summary": 1})
#     if not doc:
#         return {"summary": None, "turns": []}
#     return {"summary": doc.get("summary"), "turns": doc.get("turns", [])}

# def append_turn(
#     session_id: str,
#     user_id: Optional[str],
#     user_text: Optional[str],
#     assistant_text: str,
#     params: Optional[Dict[str, Any]] = None,
#     image_path: Optional[str] = None,
#     keep_last: int = 50,
# ) -> Dict[str, Any]:
#     now = datetime.utcnow()
#     turn = {
#         "ts": now,
#         "user": user_text or "",
#         "assistant": assistant_text or "",
#         "image_path": image_path,
#         "params": params or {},
#     }
#     doc = CONVOS.find_one_and_update(
#         {"_id": session_id},
#         {
#             "$setOnInsert": {"_id": session_id, "user_id": user_id, "created_at": now},
#             "$set": {"updated_at": now},
#             "$push": {"turns": {"$each": [turn], "$slice": -keep_last}},
#         },
#         upsert=True,
#         return_document=ReturnDocument.AFTER,
#     )
#     return doc

# def set_summary(session_id: str, summary: str) -> None:
#     CONVOS.update_one({"_id": session_id}, {"$set": {"summary": summary, "updated_at": datetime.utcnow()}}, upsert=True)
