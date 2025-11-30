import React from 'react';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import EventDetail from '../components/Events/EventDetail';

const EventDetailPage = () => {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow bg-gray-50">
                <EventDetail />
            </main>
            <Footer />
        </div>
    );
};

export default EventDetailPage;