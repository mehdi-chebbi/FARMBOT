import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Image as ImageIcon, AudioLines, ArrowUp, ThumbsUp, ThumbsDown } from 'lucide-react';

import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api, { API_URL } from '@/constants/api';


export default function Chat({user}) {
  const { t,i18n } = useTranslation();

  const [farm, setFarm] = useState(null);
  const { farmId } = useParams();
  const [inputText, setInputText] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [audioURL, setAudioURL] = useState(null);
  const [recording, setRecording] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [botLoadingMessage, setBotLoadingMessage] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const messagesEndRef = useRef(null);
 

  useEffect(() => {
    api.get(`/farms/get-one/${farmId}`).then((response) => {
      setFarm(response.data);
    });
  }, [farmId]);

  useEffect(() => {
    if (farm)
      api
        .get(`/chatbot/messages/${farm?.Conversation[0]?.conversationId}`)
        .then((response) => {
          setMessages(response.data);
          setTimeout(() => scrollToBottom(), 500);
        });
  }, [farm]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleImagePick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      const images = files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      }));
      setSelectedImages((prev) => [...prev, ...images]);
    };
    input.click();
  };

  const sendAudioToApi = async (audioBlob) => {
    const formData = new FormData();
    formData.append('file', audioBlob, 'audio.mp3');
    try {
      const response = await api.post(`/chatbot/audio`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      const data = await response.data;
      return data.transcription;
    } catch (err) {
      console.error('Error sending audio:', err);
      return '';
    }
  };

  const handleAudioRecord = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
        setAudioURL(URL.createObjectURL(audioBlob));
        const transcription = await sendAudioToApi(audioBlob);
        setInputText(transcription);
      };
    } else {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorder.start();
      setRecording(true);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() && selectedImages.length === 0) return;

    const userMessage = {
      text: inputText,
      images: selectedImages.map((img) => img.url),
      id: Date.now(),
      sender: 'User',
    };
    setMessages((prev) => [...prev, { ...userMessage, createdAt: new Date().toISOString() }]);
    setTimeout(() => scrollToBottom(), 100);
    setInputText('');

    setBotLoadingMessage(true);

    try {
      const formData = new FormData();
      const lg=i18n.language;
      if(lg==='en') formData.append('language', 'english');
      else if(lg==='fr') formData.append('language', 'french');
      else if(lg==='ar') formData.append('language', 'arabic');
      console.log(lg,"lg");
      
   console.log(formData.get('language'),"formdata");
   
      if (userMessage.text) formData.append('text', userMessage.text);
      selectedImages.forEach((img) => formData.append('image', img.file));
      setSelectedImages([]);
      const response = await api.post(
        `/chatbot/message/${farm.Conversation[0].conversationId}`,
        formData ,{headers: {
          'Content-Type': 'multipart/form-data',
        }
      }
      );

      const data = await response.data;
      setMessages((prev) => [
        ...prev,
        {
          text: data.analysis,
          id: Date.now(),
          sender: 'bot',
          createdAt: new Date().toISOString(),
          messageId: data.messageId,
          reaction: 'NOTHING',
        },
      ]);
      setBotLoadingMessage(false);
      setTimeout(() => scrollToBottom(), 100);
    } catch (err) {
      console.error('Error fetching bot response:', err);
      setBotLoadingMessage(false);
    }
  };

  // --- LIKE / DISLIKE HANDLERS WITH EXCLUSIVE TOGGLE ---
  const handleLike = async (messageId, currentReaction) => {
    try {
      let newReaction = 'LIKE';
      if (currentReaction === 'LIKE') {
        newReaction = 'NOTHING'; // ken na7a like yarja nothing
      }

      setMessages((prev) =>
        prev.map((msg) => (msg.messageId === messageId ? { ...msg, reaction: newReaction } : msg))
      );

      await api.patch(`/chatbot/message/${messageId}`, {
        reaction: newReaction,
      });
    } catch (err) {
      console.error('Error liking message:', err);
    }
  };

  const handleDislike = async (messageId, currentReaction) => {
    try {
      let newReaction = 'DISLIKE';
      if (currentReaction === 'DISLIKE') {
        newReaction = 'NOTHING'; // ken na7a dislike yarja nothing
      }

      setMessages((prev) =>
        prev.map((msg) => (msg.messageId === messageId ? { ...msg, reaction: newReaction } : msg))
      );

      await api.patch(`/chatbot/message/${messageId}`, {
        reaction: newReaction,
      });
    } catch (err) {
      console.error('Error disliking message:', err);
    }
  };

  return (
    <div className="px-2 sm:p-4 flex flex-col justify-between h-screen md:h-[90vh]">
      {/* MESSAGES */}
      <div className="  overflow-y-scroll h-full w-full">
        {messages.map((msg) =>
          msg.sender === 'User' ? (
            <div key={msg.id} className="flex items-start gap-2">
              <img
                src={
                  user.profileImageUrl
                    ? API_URL + user.profileImageUrl
                    : 'https://static.vecteezy.com/system/resources/previews/008/442/086/non_2x/illustration-of-human-icon-user-symbol-icon-modern-design-on-blank-background-free-vector.jpg'
                }
                alt="user"
                className="w-8 h-8 rounded-full"
              />
              <div>
                <div className="bg-[#F3F4F6] rounded-2xl p-3 max-w-md shadow-sm">
                  {msg.images?.length > 0 && (
                    <img
                      src={msg.images[0]}
                      alt="uploaded"
                      className="rounded-lg w-48 h-32 object-cover mb-2"
                    />
                  )}
                  {msg?.mediaUrl?.length > 0 && (
                    <img
                      src={`${API_URL}${msg.mediaUrl}`}
                      alt="uploaded"
                      className="rounded-lg w-48 h-32 object-cover mb-2"
                    />
                  )}
                  <p className="text-sm text-gray-800">{msg.text || msg.content}</p>
                </div>
                <p>
                  {msg.createdAt.slice(0, 10).split('-').reverse().join('-')}{' '}
                  {msg.createdAt.slice(11, 16)}
                </p>
              </div>
            </div>
          ) : (
            <div key={msg.id} className="flex flex-col items-end">
              <div className="bg-white border rounded-xl p-4 max-w-xl shadow-sm space-y-3">
                <div className="prose prose-sm text-gray-700">
                  <ReactMarkdown>{msg.text || msg.content}</ReactMarkdown>
                </div>
              </div>
              <p>
                {msg?.createdAt?.slice(0, 10).split('-').reverse().join('-')}{' '}
                {msg?.createdAt?.slice(11, 16)}
              </p>
              <div className="flex gap-4 p-2 rounded-xl mt-2 bg-white border border-gray-200 w-28">
                <button
                  onClick={() => handleLike(msg.messageId, msg.reaction)}
                  title={t('chat.thumbs_up')}
                >
                  <ThumbsUp
                    className={`w-5 h-5 cursor-pointer ${
                      msg.reaction === 'LIKE' ? 'text-blue-600' : 'text-gray-500'
                    }`}
                  />
                </button>
                <button
                  onClick={() => handleDislike(msg.messageId, msg.reaction)}
                  title={t('chat.thumbs_down')}
                >
                  <ThumbsDown
                    className={`w-5 h-5 cursor-pointer ${
                      msg.reaction === 'DISLIKE' ? 'text-red-600' : 'text-gray-500'
                    }`}
                  />
                </button>
              </div>
            </div>
          )
        )}
        <div ref={messagesEndRef}></div>
      </div>
      {/* CHAT INPUT */}
      <div className="bg-white border-t p-3 fixed bottom-0 left-0 w-full md:static md:w-auto">
        {selectedImages.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {selectedImages.map((img, idx) => (
              <div style={{ position: 'relative' }} key={idx}>
                <img
                  src={img.url}
                  alt="preview"
                  className="w-20 h-20 object-cover rounded-lg border"
                />
                <button
                  style={{ position: 'absolute', top: 0, right: 0 }}
                  className="text-white text-sm mt-1 bg-red-500 rounded-full px-2"
                  onClick={() =>
                    setSelectedImages((prev) => prev.filter((_, index) => index !== idx))
                  }
                >
                  x
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="rounded-2xl border border-ossGreen bg-ossGreen p-2 w-full">
          <div className="text-white px-2 py-1">
            {botLoadingMessage ? t('chat.typing') : t('chat.agent_waiting')}
          </div>
          <form className="mt-2 items-center gap-2 bg-white rounded-xl p-2" onSubmit={handleSend}>
            <input
              className="flex-1 text-base border-none outline-none w-full"
              placeholder={t('chat.input_placeholder')}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <div className="flex justify-between mt-2 text-xs text-gray-600">
              <div className="flex gap-2">
                <button
                  className={`flex items-center gap-2 rounded-md border px-2 py-1 ${recording ? 'bg-red-100' : ''}`}
                  type="button"
                  onClick={handleAudioRecord}
                  disabled={loadingAudio}
                >
                  <AudioLines className="w-3.5 h-3.5" />
                  {loadingAudio
                    ? t('chat.transcribing')
                    : recording
                      ? t('chat.stop')
                      : t('chat.audio')}
                </button>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-md border px-2 py-1"
                  onClick={handleImagePick}
                >
                  <ImageIcon className="w-3.5 h-3.5" /> {t('chat.image')}
                </button>
              </div>
              <button className="rounded-full bg-ossGreen p-2 text-white" type="submit">
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
