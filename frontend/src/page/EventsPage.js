import React from 'react';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import EventList from '../components/Events/EventList'; // Import component bạn vừa tạo

const EventsPage = () => {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow py-8 bg-gray-50">
                <EventList />
            </main>
            <Footer />
        </div>
    );
};

export default EventsPage;