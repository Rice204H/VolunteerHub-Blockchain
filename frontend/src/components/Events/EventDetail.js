import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ethers } from 'ethers';
// IMPORT CÁC FILE ABI (Bản đồ Contract)
import EventABI from '../../artifacts/VolunteerEvent.json';
import CoinABI from '../../artifacts/VolunteerCoin.json'; 
import { CONTRACT_ADDRESSES } from '../../utils/constants';
// IMPORT ICON VÀ THÔNG BÁO
import { Calendar, MapPin, Users, User, ArrowLeft, CheckCircle, Award, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const EventDetail = () => {
  const { id } = useParams(); // Lấy địa chỉ Event từ URL
  // --- STATE QUẢN LÝ DỮ LIỆU ---
  const [event, setEvent] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fundBalance, setFundBalance] = useState("0");
  
  // State lưu điểm đánh giá (Rating) cho từng user
  const [rating, setRating] = useState({}); 

  // --- HÀM TẢI DỮ LIỆU ---
  useEffect(() => {
    const loadEventData = async () => {
        if (!window.ethereum) return;
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const userAddress = await signer.getAddress();
          
          // Kết nối Contract Event và Contract Coin
          const contract = new ethers.Contract(id, EventABI.abi, provider);
          const coinContract = new ethers.Contract(CONTRACT_ADDRESSES.VOLUNTEER_COIN, CoinABI.abi, provider);
    
          // 1. Lấy thông tin chi tiết sự kiện
          const data = await contract.getDetails();
          const organizer = data[0];
          
          // 2. Lấy danh sách tình nguyện viên
          const volData = await contract.getRegisteredVolunteers();
          
          // 3. Lấy số dư quỹ thưởng (Coin) của sự kiện này
          let balance = "0";
          try {
             const balanceBN = await coinContract.balanceOf(id);
             balance = ethers.formatEther(balanceBN);
          } catch(e) { console.log("Chưa load được số dư Coin"); }
    
          // 4. Kiểm tra xem user hiện tại đã đăng ký chưa
          const registered = await contract.isRegistered(userAddress);
    
          // Cập nhật State
          setEvent({
            organizer: organizer,
            title: data[1],
            description: data[2],
            location: data[3],
            date: new Date(Number(data[4]) * 1000).toLocaleString('vi-VN'),
            maxParticipants: Number(data[5]),
            registeredCount: Number(data[6]),
            isCompleted: data[7]
          });
    
          // Format danh sách volunteers cho dễ dùng
          const formattedVols = volData.map(v => ({
            address: v[0],
            isCheckedIn: v[1],
            rating: Number(v[2]),
            hasReceivedReward: v[3]
          }));
    
          setVolunteers(formattedVols);
          // Kiểm tra quyền Organizer (So sánh địa chỉ ví)
          setIsOrganizer(organizer.toLowerCase() === userAddress.toLowerCase());
          setIsRegistered(registered);
          setFundBalance(balance);
    
        } catch (error) {
          console.error("Lỗi load dữ liệu:", error);
        }
        setLoading(false);
      };

    loadEventData();
  }, [id]);


  // --- CHỨC NĂNG 1: USER ĐĂNG KÝ ---
  const handleRegister = async () => {
    if (!window.ethereum) return toast.error("Cần kết nối ví!");
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(id, EventABI.abi, signer);
      
      const tx = await contract.register();
      toast.loading("Đang đăng ký...");
      await tx.wait();
      
      toast.dismiss();
      toast.success("Đăng ký thành công!");
      window.location.reload(); // Tải lại trang để cập nhật
    } catch (error) {
      toast.error("Lỗi đăng ký! (Có thể đã full hoặc đã đăng ký)");
    }
  };

  // --- CHỨC NĂNG 2: ORGANIZER NẠP QUỸ ---
  const handleFundEvent = async () => {
    const amount = prompt("Nhập số lượng Coin muốn nạp vào quỹ thưởng (VLC):");
    if (!amount) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      // Kết nối với Contract COIN để chuyển tiền
      const coinContract = new ethers.Contract(CONTRACT_ADDRESSES.VOLUNTEER_COIN, CoinABI.abi, signer);
      
      const weiAmount = ethers.parseEther(amount);
      const tx = await coinContract.transfer(id, weiAmount); // Chuyển tiền vào địa chỉ Event
      
      toast.loading("Đang nạp quỹ...");
      await tx.wait();
      
      toast.dismiss();
      toast.success(`Đã nạp ${amount} VLC vào quỹ!`);
      window.location.reload();
    } catch (error) {
      console.error(error);
      toast.error("Lỗi nạp quỹ (Kiểm tra số dư Coin của bạn)!");
    }
  };

  // --- CHỨC NĂNG 3: ORGANIZER ĐIỂM DANH ---
  const handleCheckIn = async (volAddress) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(id, EventABI.abi, signer);
      
      const tx = await contract.checkIn(volAddress);
      toast.loading("Đang điểm danh...");
      await tx.wait();
      
      toast.dismiss();
      toast.success("Điểm danh thành công!");
      window.location.reload();
    } catch (error) {
      toast.error("Lỗi điểm danh!");
    }
  };

  // --- CHỨC NĂNG 4: ORGANIZER TRẢ THƯỞNG ---
  const handleReward = async (volAddress) => {
    const score = rating[volAddress]; // Lấy điểm từ ô nhập liệu
    if (!score || score < 1 || score > 10) return toast.error("Điểm phải từ 1-10");

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(id, EventABI.abi, signer);
      
      // Link ảnh NFT mẫu (Bạn có thể thay bằng link ảnh của dự án bạn)
      const mockTokenURI = "https://gateway.pinata.cloud/ipfs/QmQqzMTavQgT4f4T5v6PWBp7XNKtoPmC9jvn12WPT3gkSE"; 

      const tx = await contract.rateAndReward(volAddress, score, mockTokenURI);
      toast.loading("Đang chấm điểm & gửi thưởng...");
      await tx.wait();
      
      toast.dismiss();
      toast.success("Đã gửi phần thưởng!");
      window.location.reload();
    } catch (error) {
      console.error(error);
      toast.error("Lỗi: Quỹ thưởng không đủ hoặc User chưa điểm danh.");
    }
  };

  // --- GIAO DIỆN HIỂN THỊ ---
  if (loading) return <div className="text-center py-20">Đang tải dữ liệu...</div>;
  if (!event) return <div className="text-center py-20">Không tìm thấy sự kiện.</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Nút quay lại */}
      <Link to="/events" className="flex items-center text-gray-500 mb-6 hover:text-green-600">
        <ArrowLeft className="w-4 h-4 mr-1"/> Quay lại danh sách
      </Link>
      
      {/* PHẦN 1: THÔNG TIN SỰ KIỆN (AI CŨNG THẤY) */}
      <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold mb-2 text-gray-900">{event.title}</h1>
                <div className="flex gap-4 text-gray-500 text-sm mt-3">
                    <span className="flex items-center bg-gray-100 px-3 py-1 rounded-full"><Calendar className="w-4 h-4 mr-2"/> {event.date}</span>
                    <span className="flex items-center bg-gray-100 px-3 py-1 rounded-full"><MapPin className="w-4 h-4 mr-2"/> {event.location}</span>
                </div>
                <div className="flex items-center mt-3 text-sm text-gray-500">
                    <User className="w-4 h-4 mr-2"/> Người tổ chức: <span className="font-mono ml-1 bg-green-50 text-green-700 px-2 rounded">{event.organizer}</span>
                </div>
            </div>

            {/* Nút Đăng ký (Chỉ hiện nếu chưa đăng ký và không phải Organizer) */}
            {!isOrganizer && !isRegistered && (
                <button onClick={handleRegister} className="bg-green-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-green-700 shadow-lg transition transform hover:-translate-y-1">
                    Đăng Ký Tham Gia
                </button>
            )}
            {/* Trạng thái đã Đăng ký */}
            {isRegistered && (
                <div className="bg-green-50 text-green-700 px-6 py-3 rounded-lg font-bold flex items-center border border-green-200">
                    <CheckCircle className="w-5 h-5 mr-2"/> Bạn Đã Đăng Ký
                </div>
            )}
        </div>
        <hr className="my-6 border-gray-100"/>
        <h3 className="font-bold text-gray-800 mb-2">Mô tả hoạt động:</h3>
        <p className="text-gray-700 whitespace-pre-line leading-relaxed">{event.description}</p>
      </div>

      {/* PHẦN 2: DASHBOARD QUẢN LÝ (CHỈ ORGANIZER MỚI THẤY) */}
      {isOrganizer && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-8 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-blue-900 flex items-center">
                <Award className="w-7 h-7 mr-2 text-blue-600"/> Quản Lý & Trả Thưởng
            </h2>
            
            {/* Ô hiển thị Quỹ thưởng */}
            <div className="bg-white px-5 py-3 rounded-xl border border-blue-100 shadow-sm flex items-center gap-4">
                <div>
                    <p className="text-xs text-gray-500 uppercase font-semibold">Quỹ thưởng sự kiện</p>
                    <p className="font-bold text-green-600 text-xl">{fundBalance} VLC</p>
                </div>
                <button onClick={handleFundEvent} className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center font-medium transition">
                    <DollarSign className="w-4 h-4 mr-1"/> Nạp Quỹ
                </button>
            </div>
          </div>

          {/* Bảng danh sách tình nguyện viên */}
          <div className="overflow-hidden bg-white rounded-xl border shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wider">
                <tr>
                  <th className="p-4 font-semibold">Tình nguyện viên</th>
                  <th className="p-4 text-center font-semibold">Điểm danh</th>
                  <th className="p-4 text-center font-semibold">Đánh giá (1-10)</th>
                  <th className="p-4 text-center font-semibold">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {volunteers.length === 0 ? (
                    <tr><td colSpan="4" className="p-8 text-center text-gray-400 italic">Chưa có ai đăng ký tham gia.</td></tr>
                ) : volunteers.map((vol, idx) => (
                  <tr key={idx} className="hover:bg-blue-50 transition-colors">
                    {/* Cột 1: Địa chỉ ví */}
                    <td className="p-4">
                        <div className="font-mono text-sm text-gray-700 bg-gray-100 inline-block px-2 py-1 rounded">
                            {vol.address.slice(0,6)}...{vol.address.slice(-4)}
                        </div>
                    </td>

                    {/* Cột 2: Điểm danh */}
                    <td className="p-4 text-center">
                        {vol.isCheckedIn ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                ✓ Đã tham gia
                            </span>
                        ) : (
                            <button onClick={() => handleCheckIn(vol.address)} className="text-blue-600 hover:text-blue-800 underline text-xs font-medium">
                                Xác nhận có mặt
                            </button>
                        )}
                    </td>

                    {/* Cột 3: Nhập điểm */}
                    <td className="p-4 text-center">
                        {vol.hasReceivedReward ? (
                            <div className="flex justify-center">
                                <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full border border-yellow-200">
                                    {vol.rating} / 10 điểm
                                </span>
                            </div>
                        ) : (
                            <input 
                                type="number" min="1" max="10"
                                className="w-20 border border-gray-300 rounded-lg p-1.5 text-center focus:ring-2 focus:ring-blue-500 outline-none text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                                placeholder="Nhập..."
                                disabled={!vol.isCheckedIn}
                                onChange={(e) => setRating({...rating, [vol.address]: e.target.value})}
                            />
                        )}
                    </td>

                    {/* Cột 4: Nút Gửi thưởng */}
                    <td className="p-4 text-center">
                        {vol.hasReceivedReward ? (
                            <span className="text-xs text-gray-400 font-medium italic">Đã hoàn tất</span>
                        ) : (
                            <button 
                                onClick={() => handleReward(vol.address)}
                                disabled={!vol.isCheckedIn}
                                className={`text-xs px-4 py-2 rounded-lg text-white font-medium shadow-sm transition-all
                                    ${!vol.isCheckedIn 
                                        ? 'bg-gray-300 cursor-not-allowed' 
                                        : 'bg-orange-500 hover:bg-orange-600 hover:shadow-md'}`}
                            >
                                🎁 Gửi Quà
                            </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Chú thích luật trả thưởng */}
          <div className="mt-4 bg-blue-100 text-blue-800 px-4 py-3 rounded-lg text-xs flex items-start">
            <Award className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0"/>
            <div>
                <span className="font-bold">Cơ chế trả thưởng tự động:</span><br/>
                • <strong>1-5 điểm:</strong> Nhận 10 Coin.<br/>
                • <strong>6-8 điểm:</strong> Nhận 50 Coin.<br/>
                • <strong>9-10 điểm:</strong> Nhận 100 Coin + <span className="font-bold text-purple-600">NFT Chứng nhận xuất sắc</span>.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetail;