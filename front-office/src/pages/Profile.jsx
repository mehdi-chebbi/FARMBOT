import { useContext, useState } from 'react';

import {
  UserCircle,
  CloudUpload,
  X,
  Eye,
  EyeOff,
  UserRoundPen,
  Key,
  CheckCircle2,
} from 'lucide-react';
import profileImg from '../assets/user.png';
import { userContext } from '@/Routes';
import { useTranslation } from 'react-i18next';
import { getMe } from '@/api/auth';
import ImageCropper from '@/components/common/ImageCropper';
import api, { API_URL } from '@/constants/api';

export default function Profile() {
  const { t } = useTranslation();
  const roles = [
    { key: 'Farmer', label: t('role.farmer') },
    { key: 'Agronomist', label: t('role.agronomist') },
    { key: 'Consultant', label: t('role.consultant') },
    { key: 'Researcher', label: t('role.researcher') },
    { key: 'Other', label: t('role.other') },
  ];

  const { setUser, user } = useContext(userContext);

  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // password visibility
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // edit modes
  const [editProfile, setEditProfile] = useState(false);
  const [editPassword, setEditPassword] = useState(false);

  // form fields
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    organization: '',
    role: '',
    phoneNumber: '',
  });
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [popupMessage, setPopupMessage] = useState(null);
  const [tempImage, setTempImage] = useState(null);
  const [showCropper, setShowCropper] = useState(false);


  const showPopup = (msg) => {
    setPopupMessage(msg);
    setTimeout(() => setPopupMessage(null), 4000);
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setTempImage(reader.result); // base64 preview
        setShowCropper(true);
      };
      reader.readAsDataURL(file);
    }
  };
  const removeImage = () => setFile(null);


  const handleProfileSave = async (e) => {
    e.preventDefault();
    setErrors({});
    const tempErrors = {};
    if (!formData.fullName.trim()) tempErrors.fullName = t('Full name is required');
    if (!formData.email.trim()&&!formData.phoneNumber){
       tempErrors.email = t('Email is required');
    }
    if (!formData.role.trim()) tempErrors.role = t('Role is required');
    if (Object.keys(tempErrors).length > 0) return setErrors(tempErrors);

    try {
      setIsUpdatingProfile(true);
      const data = new FormData();
      data.append('fullName', formData.fullName);
      if (formData.email) data.append('email', formData.email);
      data.append('organization', formData.organization || '');
      data.append('role', formData.role || '');
      if (formData.phoneNumber) data.append('phoneNumber', formData.phoneNumber);

      if (file) data.append('avatar', file);

      const response = await api.patch(`/users/update-user/${user.userId}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setEditProfile(false);
      localStorage.setItem('token', response.data.access_token);
      setUser(await getMe());
      showPopup(t('Profile updated successfully'));
      setFile(null);
    } catch (err) {
      if (err.response?.status === 400 && err.response.data.errors) {
        setErrors(err.response.data.errors);
      } else {
        setErrors({ global: 'Update failed' });
      }
    } finally {
      setIsUpdatingProfile(false);
    }
  };


  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setErrors({});
    const tempErrors = {};
    if (!passwords.oldPassword.trim()) tempErrors.oldPassword = t('Old password is required');
    if (!passwords.newPassword.trim()) tempErrors.newPassword = t('New password is required');
    if (passwords.newPassword !== passwords.confirmPassword)
      tempErrors.confirmPassword = t('Passwords do not match');
    if (Object.keys(tempErrors).length > 0) return setErrors(tempErrors);

    try {
      await api.patch(`/users/update-password/${user.userId}`, {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });
      setEditPassword(false);
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
      showPopup(t('Password updated successfully'));
    } catch (err) {
      setErrors({ global: err.response?.data?.message || t('Password update failed') });
    }
  };

  const handleCancelProfile = () => {
    setEditProfile(false);
    setFormData({ fullName: '', email: '', organization: '', role: '', phoneNumber: '' });
    setErrors({});
    setFile(null);
  };
  console.log(typeof user?.phoneNumber, 'pn');
  return (
    <div className="pt-20 px-2 md:px-4 lg:px-6 gap-4 relative">
      {/* Popup Notification */}
      {popupMessage && (
        <div className="fixed top-20 right-5 z-50">
          <div className="flex items-center gap-3 rounded-lg bg-green-600 text-white px-5 py-3 shadow-lg animate-slide-in">
            <CheckCircle2 className="w-5 h-5" />
            <p className="text-sm font-medium">{popupMessage}</p>
            <button onClick={() => setPopupMessage(null)} className="ml-3 hover:text-gray-200">
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <form className="mx-auto max-w-4xl p-6 space-y-8">
        {/* Profile Info Section */}
        <section className="border border-gray-200 rounded-md p-6 space-y-6 bg-white shadow-sm sm:px-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-medium text-gray-500 border-b border-gray-200 pb-1 mb-3 sm:px-6">
              {t('Profile Info')}
            </h3>

            {!editProfile && (
              <button
                type="button"
                className="text-sm text-white p-2 rounded-lg flex items-center gap-2 bg-ossGreen hover:ossGreen"
                onClick={() => {
                  setEditProfile(true);
                  setFormData({
                    fullName: user?.fullName || '',
                    email: user?.email || '',
                    organization: user?.organization || '',
                    role: user?.role || '',
                    phoneNumber: user?.phoneNumber,
                  });
                }}
              >
                <UserRoundPen size={16} /> {t('Edit Profile')}
              </button>
            )}
          </div>

          {editProfile ? (
            <div className=" gap-6">
              {/* Profile Image */}
              <div className="flex justify-center mb-12">
                <div className="relative h-24 w-24">
                  <img
                    src={
                      editProfile
                        ? file
                          ? URL.createObjectURL(file)
                          : user?.profileImageUrl
                            ? API_URL + user.profileImageUrl
                            : profileImg
                        : user?.profileImageUrl
                          ? API_URL + user.profileImageUrl
                          : profileImg
                    }
                    alt={t('profile')}
                    className="h-24 w-24 object-cover rounded-full border border-gray-300"
                  />

                  {/* Edit icon only in edit mode */}
                  {editProfile && (
                    <label
                      htmlFor="avatar-upload"
                      className="absolute bottom-0 right-0 bg-ossGreen p-2 rounded-full cursor-pointer shadow-md hover:bg-ossGreen-500"
                    >
                      <UserRoundPen size={16} className="text-white" />
                      <input
                        id="avatar-upload"
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* User Info */}
              <div className="border-gray-200 px-4 py-5 sm:p-0">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
                  {/* Full Name */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">
                      {t('Full name')}
                      <span className="text-red-500">*</span>
                    </dt>

                    <div className="d-flex flex-col">
                      <input
                        type="text"
                        className={`w-full sm:w-auto text-sm border rounded px-2 py-1 ${
                          errors.fullName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder={t('Enter full name')}
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      />
                      {errors.fullName && (
                        <p className="text-red-600 text-xs mt-1">{t(errors.fullName)}</p>
                      )}
                    </div>
                  </div>

                  {/* Role */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">
                      {t('Role')} <span className="text-red-500">*</span>
                    </dt>

                    <div className="flex flex-col w-full sm:w-auto">
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className={`w-full border rounded px-2 py-1 ${
                          errors.role ? 'border-red-500' : 'border-gray-300'
                        }`}
                      >
                        <option value="">{t('Select role')}</option>
                        {roles.map((role) => (
                          <option key={role.key} value={role.key}>
                            {role.label}
                          </option>
                        ))}
                      </select>

                      {errors.role && <p className="text-red-600 text-xs mt-1">{t(errors.role)}</p>}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">
                      {t('Email')} <span className="text-red-500">*</span>
                    </dt>

                    <div className="d-flex flex-col">
                      <input
                        type="email"
                        className={`w-full sm:w-auto text-sm border rounded px-2 py-1 ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        value={formData.email}
                        placeholder={t('Enter email')}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                      {errors.email && (
                        <p className="text-red-600 text-xs mt-1">{t(errors.email)}</p>
                      )}
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">{t('Phone')}</dt>

                    <input
                      type="text"
                      className="w-full sm:w-auto text-sm border border-gray-300 rounded px-2 py-1"
                      value={formData.phoneNumber}
                      placeholder={t('Enter phone number')}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    />
                  </div>

                  {/* Organization */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">
                      {t('Organization')}
                    </dt>

                    <input
                      type="text"
                      className="w-full sm:w-auto text-sm border border-gray-300 rounded px-2 py-1"
                      value={formData.organization}
                      placeholder={t('Enter organization')}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    />
                  </div>
                </dl>
              </div>

              {/* Action buttons */}
              {editProfile && (
                <div className="flex justify-end gap-x-4 mt-4">
                  <button
                    type="button"
                    className="text-sm font-semibold text-gray-900"
                    onClick={handleCancelProfile}
                  >
                    {t('Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className={`rounded-md px-4 py-2 text-sm font-semibold text-white shadow-sm focus:ring-2 focus:ring-ossGreen
    ${isUpdatingProfile ? 'bg-gray-400 cursor-not-allowed' : 'bg-ossGreen hover:bg-ossGreen-500'}`}
                    onClick={handleProfileSave}
                  >
                    {isUpdatingProfile ? t('Saving...') : t('Save')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className=" gap-6">
              {/* Profile Image Centered */}
              <div className="flex justify-center mb-12">
                <div className="border h-24 w-24 border-gray-300 rounded-full overflow-hidden flex-shrink-0">
                  <img
                    src={
                      file
                        ? URL.createObjectURL(file) // show local preview while waiting
                        : user?.profileImageUrl
                          ? API_URL + user.profileImageUrl
                          : profileImg
                    }
                    alt={t('profile')}
                    className="h-24 w-24 object-cover rounded-full border border-gray-300"
                  />
                </div>
              </div>

              {/* User Info */}
              <div className="border-gray-200 px-4 py-5 sm:p-0">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
                  {/* Full Name */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">
                      {' '}
                      {t('Full name')}
                    </dt>
                    <dd className=" text-gray-900 sm:text-sm text-xs">
                      {user?.fullName || (
                        <span className="text-xs text-gray-400 italic">{t('Not provided')}</span>
                      )}
                    </dd>
                  </div>

                  {/* Role */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]"> {t('Role')}</dt>
                    <dd className=" text-gray-900 sm:text-sm text-xs">
                      {user?.role || (
                        <span className="text-xs text-gray-400 italic">{t('Not provided')}</span>
                      )}
                    </dd>
                  </div>

                  {/* Email */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">
                      {' '}
                      {t('Email')}{' '}
                    </dt>
                    <dd className=" text-gray-900 sm:text-sm text-xs break-all">
                      {user?.email || (
                        <span className="text-xs text-gray-400 italic">{t('Not provided')}</span>
                      )}
                    </dd>
                  </div>

                  {/* Phone */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">{t('Phone')}</dt>
                    <dd className="text-gray-900 sm:text-sm text-xs">
                      {user?.phoneNumber &&
                      user.phoneNumber !== 'null' &&
                      user.phoneNumber.trim() !== '' ? (
                        user.phoneNumber
                      ) : (
                        <span className="text-xs text-gray-400 italic">{t('Not provided')}</span>
                      )}
                    </dd>
                  </div>

                  {/* Organization */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-y-1 sm:gap-x-4 border-b border-gray-200 py-3 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500 sm:w-[110px]">
                      {t('Organization')}
                    </dt>
                    <dd className=" text-gray-900 sm:text-sm text-xs">
                      {user?.organization || (
                        <span className="text-xs text-gray-400 italic">{t('Not provided')}</span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </section>

        {/* Change Password Section */}
        <section className="border border-gray-400 rounded-md p-6 bg-white shadow-sm space-y-6">
          <h3 className="text-xs font-medium text-gray-500 border-b border-gray-200 pb-1 mb-3 sm:px-6">
            {t('Change Password')}
          </h3>

          {editPassword ? (
            <>
              {['oldPassword', 'newPassword', 'confirmPassword'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-900">
                    {t(
                      field === 'oldPassword'
                        ? 'Old Password'
                        : field === 'newPassword'
                          ? 'New Password'
                          : 'Confirm New Password'
                    )}
                  </label>
                  <div className={field === 'oldPassword' ? '' : 'relative mt-2'}>
                    <input
                      type={
                        field === 'oldPassword'
                          ? 'password'
                          : field === 'newPassword'
                            ? showNewPassword
                              ? 'text'
                              : 'password'
                            : showConfirmPassword
                              ? 'text'
                              : 'password'
                      }
                      value={passwords[field]}
                      onChange={(e) => setPasswords({ ...passwords, [field]: e.target.value })}
                      className={`block w-full rounded-md border-0 py-1.5 pr-10 text-gray-900 shadow-sm ring-1 ${
                        errors[field] ? 'ring-red-500' : 'ring-gray-300'
                      } placeholder:text-gray-400 focus:ring-2 focus:ring-ossGreen sm:text-sm`}
                    />
                    {field !== 'oldPassword' && (
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        onClick={() =>
                          field === 'newPassword'
                            ? setShowNewPassword(!showNewPassword)
                            : setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {field === 'newPassword' ? (
                          showNewPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )
                        ) : showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    )}
                  </div>
                  {errors[field] && <p className="mt-1 text-sm text-red-600">{errors[field]}</p>}
                </div>
              ))}

              {errors.global && <p className="text-sm text-red-600">{errors.global}</p>}

              <div className="flex justify-end gap-x-4">
                <button
                  type="button"
                  className="text-sm font-semibold text-gray-900"
                  onClick={() => setEditPassword(false)}
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-ossGreen px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-ossGreen-500 focus:ring-2 focus:ring-ossGreen"
                  onClick={handlePasswordSave}
                >
                  {t('Save')}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              className="text-sm text-white p-2 rounded-lg flex items-center gap-3 bg-ossGreen hover:bg-ossGreen-500"
              onClick={() => setEditPassword(true)}
            >
              <Key size={16} /> {t('I want to change my password')}
            </button>
          )}
        </section>
      </form>
      {showCropper && (
        <ImageCropper
          image={tempImage}
          onCancel={() => setShowCropper(false)}
          onCropDone={(croppedFile) => {
            setFile(croppedFile);
            setShowCropper(false);
          }}
        />
      )}
    </div>
  );
}
