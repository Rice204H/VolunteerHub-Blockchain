import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Link } from 'react-router-dom';
import { CONTRACT_ADDRESSES } from '../../utils/constants';
import EventFactoryABI from '../../artifacts/VolunteerEventFactory.json';
import EventABI from '../../artifacts/VolunteerEvent.json';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    if (!window.ethereum) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const factoryContract = new ethers.Contract(CONTRACT_ADDRESSES.EVENT_FACTORY, EventFactoryABI.abi, provider);

    try {
      const eventAddresses = await factoryContract.getDeployedEvents();
      
      const eventDataPromise = eventAddresses.map(async (address) => {
        const eventContract = new ethers.Contract(address, EventABI.abi, provider);
        const details = await eventContract.getDetails();
        return {
          address,
          organizer: details[0],
          title: details[1],
          description: details[2],
          location: details[3],
          startDate: new Date(Number(details[4]) * 1000).toLocaleDateString('vi-VN'),
          maxParticipants: Number(details[5]),
          registeredCount: Number(details[6]),
          isCompleted: details[7]
        };
      });

      const data = await Promise.all(eventDataPromise);
      setEvents(data.reverse()); 
    } catch (error) {
      console.error("Lỗi tải sự kiện:", error);
    }
    setLoading(false);
  };

  if (loading) return (
    <div className="flex justify-center items-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
    </div>
  );

  return (
    <div className="container mx-auto px-4">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Sự kiện mới nhất</h2>
        <Link to="/create-event" className="bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700 transition font-medium shadow-sm">
          + Tạo Sự Kiện
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.length === 0 ? (
          <div className="col-span-3 text-center py-10 text-gray-500 bg-gray-50 rounded-xl">
            Chưa có sự kiện nào được tạo.
          </div>
        ) : events.map((event) => (
          <div key={event.address} className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <span className="inline-block px-3 py-1 text-xs font-semibold text-green-700 bg-green-50 rounded-full">
                  Tình nguyện
                </span>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                   {event.registeredCount}/{event.maxParticipants} Đã tham gia
                </span>
              </div>

              <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-green-600 transition-colors line-clamp-1">
                {event.title}
              </h3>
              <p className="text-gray-600 mb-4 line-clamp-2 text-sm">{event.description}</p>
              
              <div className="space-y-2 mb-6 border-t pt-4 border-dashed">
                <div className="flex items-center text-sm text-gray-500">
                  <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                  <span className="truncate">{event.location}</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{event.startDate}</span>
                </div>
              </div>

              <Link to={`/event/${event.address}`} 
                className="flex items-center justify-center w-full bg-gray-50 text-gray-700 py-3 rounded-lg hover:bg-green-600 hover:text-white transition-all font-medium group-hover:shadow-green-200">
                Xem Chi Tiết <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventList;