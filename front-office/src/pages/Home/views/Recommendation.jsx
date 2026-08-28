import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaThumbsUp, FaThumbsDown } from 'react-icons/fa';
import { Modal } from '@mui/material';
import api, { API_URL } from '@/constants/api';


export default function Recommendation({ user }) {
  const { t, i18n } = useTranslation();
  const { farmId } = useParams();
  const [farm, setFarm] = useState(null);
  const [diseasesCrops, setDiseasesCrops] = useState([]);
  const [cropId, setCropId] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [selected, setSelected] = useState(null);

  const [feedbackCounts, setFeedbackCounts] = useState({ LIKE: 0, DISLIKE: 0 });
  const [userReaction, setUserReaction] = useState('NOTHING');
  const [loading, setLoading] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [iaRecommendation, setIaRecommendation] = useState(null);

  // Fetch cropId for the farm
  useEffect(() => {
    api.get(`/farms/get-one/${farmId}`).then((response) => {
      setCropId(response.data.parcels[0].cropParcels[0].cropId);
    });
    api.get(`/farms/get-one/${farmId}`).then((res) => setFarm(res.data));
  }, [farmId]);

  // Fetch disease-crops for the selected crop
  useEffect(() => {
    if (cropId) {
      api
        .get(`/disease-crops/by-crop/${cropId}`)
        .then((res) => setDiseasesCrops(res.data));
    }
  }, [cropId]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    setSelected({ ...selected, [name]: +value });
  };

  // Fetch feedback counts and user reaction
  const fetchFeedbackCountsAndReaction = async (recommendationId) => {
    // Counts
    const countsRes = await api.get(
      `/recommendation-feedbacks/count/${recommendationId}`
    );
    const counts = { LIKE: 0, DISLIKE: 0 };
    countsRes.data.forEach((item) => (counts[item.reaction] = item._count.reaction));
    setFeedbackCounts(counts);

    // User reaction
    const userRes = await api.get(
      `/recommendation-feedbacks/user/${recommendationId}?userId=${user.userId}`
    );
    setUserReaction(userRes.data?.reaction || 'NOTHING');
  };

  // Handle reaction clicks
  const handleReaction = async (reaction) => {
    if (!recommendation?.[0]?.id) return;
    const recId = recommendation[0].id;

    let newReaction = reaction;

    // Toggle: if the user clicks the same reaction again, reset to 'NOTHING'
    if (userReaction === reaction) {
      newReaction = 'NOTHING';
    }

    await api.post(`/recommendation-feedbacks`, {
      userUserId: user.userId,
      recommendationId: recId,
      reaction: newReaction,
    });

    // Refresh feedback counts and user reaction
    fetchFeedbackCountsAndReaction(recId);
  };

  // Handle recommendation submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setRecommendation(null); // Clear previous recommendation
    setLoading(true); // Start loading

    if (!selected?.diseaseCropId) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get(
        `/recommendations/by-disease-crop/${selected.diseaseCropId}`
      );
      console.log(res.data, 'res get recommendation');

      if (res.data[0]?.id) {
        const rec = res.data[0];
        setRecommendation(res.data);

        // Create default feedback
        await api.post(`/recommendation-feedbacks/default`, {
          userUserId: user.userId,
          recommendationId: rec.id,
        });

        // Fetch feedback counts and user reaction
        await fetchFeedbackCountsAndReaction(rec.id);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false); // End loading
    }
  };

  let prompt = `Quelle est la meilleure substance active pour traiter la maladie ${diseasesCrops.find((elem) => elem.id === selected?.diseaseCropId)?.Disease?.diseaseName}, . 
Quelle est la concentration de cette substance active à utiliser en une seule valeur . 
Ajouter l'unité de la concentration, . 
Quel Volume en litres de la solution finale pour le traitement (bouilli), avec unité. 
Avec quelle fréquence il faut traiter. 
Quelle partie de la plante il faut traiter.

`;

  const handleAiRecommendation = async () => {
    if (!selected?.diseaseCropId) return;
    console.log(farm, 'farm');
    console.log(selected, 'selected');

    console.log(diseasesCrops[0].id, 'dc');
    setLoadingAi(true);
    const formData = new FormData();
    formData.append('text', prompt);
    let language;
    if (i18n.language === 'ar') language = 'arabic';
    else if (i18n.language === 'en') language = 'english';
    if (i18n.language === 'fr') language = 'french';
    formData.append('language', language);

    try {
      const response = await api.post(
        `/chatbot/message/${farm.Conversation[0].conversationId}`,
        formData
      );
      setIaRecommendation(response.data.analysis);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingAi(false); // stop loading
    }
  };
  return (
    <div className="flex-1 overflow-y-auto pb-48">
      <div className=" flex items-center justify-between ">
        <form onSubmit={handleSubmit} className="flex flex-1 gap-5 justify-center items-end">
          <div className="md:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('recommendation.disease')}
            </label>
            <select
              name="diseaseCropId"
              required
              value={selected?.diseaseCropId || ''}
              onChange={handleChange}
              className="block md:w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            >
              <option value="">{t('recommendation.select')}</option>
              {diseasesCrops.map((elem) => (
                <option value={elem.id} key={elem.id}>
                  {elem?.Disease?.diseaseName}
                </option>
              ))}
            </select>
          </div>
          <button
            className="bg-green-500 hover:bg-green-600 text-white font-medium px-4 rounded-lg shadow-md transition h-10"
            type="submit"
          >
            {t('recommendation.click')}
          </button>
        </form>
        <div>
          <div className="text-center text-xs text-gray-500 mb-4 flex items-center justify-center">
            <button
              onClick={handleAiRecommendation}
              className="bg-[#fbbf24] hover:bg-green-600 text-white font-medium px-4 py-2 rounded-lg shadow-md transition mx-24 mt-10 h-10"
              disabled={loading}
              type="button"
            >
              {loadingAi ? t('aiPrediction.loading') : t('aiRecommendation.button')}
            </button>
          </div>
          <Modal open={!!iaRecommendation} onClose={() => setIaRecommendation(null)}>
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-3xl w-full mx-4 ">
                {iaRecommendation && (
                  <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 rounded-t-lg">
                    <div className="max-h-40 overflow-y-auto text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                      {iaRecommendation || t('aiPrediction.no_data')}
                    </div>
                    <div className=" text-center mt-4">
                      <button
                        onClick={() => setIaRecommendation(null)}
                        className="bg-green-500 hover:bg-green-600 text-white font-medium px-4 rounded-lg shadow-md transition h-10"
                      >
                        close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Modal>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center items-center p-6 mt-12">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-ossGreen border-b-4 "></div>
        </div>
      )}

      {!loading && recommendation && (
        <div className="flex justify-center mt-10 mx-2 md:mx-0">
          <div className="w-full max-w-lg lg:max-w-2xl flex flex-col h-full bg-white dark:bg-gray-800 border rounded-lg shadow-md">
            {/* Card title */}
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-6 text-center">
              {t('recommendation.card_title') || 'Recommendation Details'}
            </h3>

            <div className="flex-1 p-6 mb-24 ">
              {/* Horizontal fields */}
              {[
                {
                  label: t('recommendation.active_ingredient'),
                  value: recommendation[0]?.Substance?.substanceName,
                },
                {
                  label: t('recommendation.dose'),
                  value: recommendation[0]?.dose + ' ' + recommendation[0]?.doseUnit,
                },
                { label: t('recommendation.frequence'), value: recommendation[0]?.frequence },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-700"
                >
                  <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                    {item.label}:
                  </h5>
                  <p className="text-gray-600 dark:text-gray-400">{item.value || '-'}</p>
                </div>
              ))}

              {/* Vertical fields */}
              {[
                { label: t('recommendation.soil_management'), value: recommendation[0]?.tasks },
                {
                  label: t('recommendation.description'),
                  value: recommendation[0]?.recommendationText,
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col py-3 border-b border-gray-200 dark:border-gray-700"
                >
                  <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">
                    {item.label}:
                  </h5>
                  <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap break-words">
                    {item.value || '-'}
                  </p>
                </div>
              ))}
              {recommendation[0]?.fileUrl && (
                <div className="flex flex-col py-3 border-b border-gray-200 dark:border-gray-700">
                  <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">
                    {t('recommendation.file') || 'File'}:
                  </h5>
                  {(() => {
                    const url = `${API_URL}${recommendation[0].fileUrl}`;
                    const ext = recommendation[0].fileUrl.split('.').pop().toLowerCase();

                    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
                      return (
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          <img
                            src={url}
                            alt="file preview"
                            className="w-32 h-32 object-contain rounded cursor-pointer"
                          />
                        </a>
                      );
                    } else if (ext === 'pdf') {
                      return (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative block w-full h-64"
                        >
                          <iframe
                            src={url}
                            style={{
                              width: '100%',
                              height: '100%',
                              pointerEvents: 'none', // let click go to <a>
                              borderRadius: 4,
                              border: '1px solid #ccc',
                            }}
                            title="PDF preview"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-ossGreen/80 font-semibold text-sm">
                            <p className="rounded-full p-4 " style={{ background: '#FACC15' }}>
                              {t('recommendation.pdf_preview') || 'Click to see full PDF'}
                            </p>
                          </div>
                        </a>
                      );
                    } else {
                      return (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          Download File
                        </a>
                      );
                    }
                  })()}
                </div>
              )}

              {/* Like / Dislike buttons */}
              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => handleReaction('LIKE')}
                  className={`flex items-center gap-2 justify-center rounded-md py-2 px-4 w-1/2 text-sm shadow-md ${
                    userReaction === 'LIKE'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  <FaThumbsUp />
                  {t('recommendation.like')} ({feedbackCounts.LIKE})
                </button>

                <button
                  onClick={() => handleReaction('DISLIKE')}
                  className={`flex items-center gap-2 justify-center rounded-md py-2 px-4 w-1/2 text-sm shadow-md ${
                    userReaction === 'DISLIKE' // ✅ fix here
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  <FaThumbsDown />
                  {t('recommendation.dislike')} ({feedbackCounts.DISLIKE})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
