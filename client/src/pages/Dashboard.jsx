import { useState, useEffect } from 'react';
import axios from '../api/axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [gigs, setGigs] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchGigs();
    }, []);

    const fetchGigs = async (searchTerm = '') => {
        try {
            const { data } = await axios.get(`/gigs?search=${searchTerm}`);
            setGigs(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchGigs(search);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Available Gigs</h1>
                <form onSubmit={handleSearch} className="flex">
                    <input
                        type="text"
                        placeholder="Search gigs..."
                        className="p-2 border rounded-l focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-r hover:bg-blue-700 transition duration-200"
                    >
                        Search
                    </button>
                </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gigs.map((gig) => (
                    <div key={gig._id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition duration-200">
                        <h3 className="text-xl font-bold mb-2 text-gray-800">{gig.title}</h3>
                        <p className="text-gray-600 mb-4 line-clamp-3">{gig.description}</p>
                        <div className="flex justify-between items-center">
                            <span className="text-green-600 font-bold">${gig.budget}</span>
                            <Link
                                to={`/gigs/${gig._id}`}
                                className="text-blue-600 hover:underline"
                            >
                                View Details
                            </Link>
                        </div>
                        <div className="mt-4 text-sm text-gray-500">
                            Posted by: {gig.ownerId?.name || 'Unknown'}
                        </div>
                    </div>
                ))}
            </div>
            {gigs.length === 0 && (
                <p className="text-center text-gray-500 mt-10">No gigs found.</p>
            )}
        </div>
    );
};

export default Dashboard;
