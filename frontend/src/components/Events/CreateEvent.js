import React, { useState } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES } from '../../utils/constants';
import EventFactoryABI from '../../artifacts/VolunteerEventFactory.json';
import { Calendar, MapPin, Users, Type, FileText } from 'lucide-react';
import toast from 'react-hot-toast'; // Dùng toast cho đẹp giống dự án gốc

const CreateEvent = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    date: '',
    maxParticipants: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!window.ethereum) return toast.error("Vui lòng cài đặt MetaMask!");
    
    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      const factoryContract = new ethers.Contract(
        CONTRACT_ADDRESSES.EVENT_FACTORY,
        EventFactoryABI.abi,
        signer
      );

      // Chuyển đổi ngày giờ sang timestamp (giây)
      const dateTimestamp = Math.floor(new Date(formData.date).getTime() / 1000);

      const tx = await factoryContract.createEvent(
        formData.title,
        formData.description,
        formData.location,
        dateTimestamp,
        formData.maxParticipants
      );

      toast.loading("Đang tạo sự kiện...", { duration: 2000 });
      await tx.wait(); 
      toast.success("🎉 Tạo sự kiện thành công!");
      
      // Reset form
      setFormData({ title: '', description: '', location: '', date: '', maxParticipants: '' });
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra: " + (error.reason || error.message));
    }
    setLoading(false);
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tên sự kiện */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Type className="w-4 h-4" /> Tên sự kiện
          </label>
          <input name="title" value={formData.title} onChange={handleChange} required 
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            placeholder="Ví dụ: Dọn rác bãi biển Vũng Tàu"
          />
        </div>
        
        {/* Mô tả */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Mô tả chi tiết
          </label>
          <textarea name="description" value={formData.description} onChange={handleChange} required rows="4"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            placeholder="Mô tả về hoạt động, yêu cầu tình nguyện viên..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Địa điểm */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Địa điểm
            </label>
            <input name="location" value={formData.location} onChange={handleChange} required 
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          {/* Thời gian */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Thời gian bắt đầu
            </label>
            <input type="datetime-local" name="date" value={formData.date} onChange={handleChange} required 
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        {/* Số lượng */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Users className="w-4 h-4" /> Số lượng tối đa
          </label>
          <input type="number" name="maxParticipants" value={formData.maxParticipants} onChange={handleChange} required min="1"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        <button disabled={loading} type="submit" 
          className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition-colors disabled:bg-gray-400 flex justify-center items-center gap-2 shadow-lg shadow-green-600/20">
          {loading ? "Đang xử lý..." : "🚀 Tạo Sự Kiện Ngay"}
        </button>
      </form>
    </div>
  );
};

export default CreateEvent;