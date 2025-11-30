import React from 'react';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import CreateEvent from '../components/Events/CreateEvent';

const CreateEventPage = () => {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow py-10 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="max-w-3xl mx-auto">
                        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
                            Tổ Chức Sự Kiện Tình Nguyện
                        </h1>
                        <CreateEvent />
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default CreateEventPage;