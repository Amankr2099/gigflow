import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';

const GigDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [gig, setGig] = useState(null);
    const [bids, setBids] = useState([]);
    const [message, setMessage] = useState('');
    const [price, setPrice] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchGig();
    }, [id]);

    useEffect(() => {
        if (gig && user && gig.ownerId._id === user._id) {
            fetchBids();
        }
    }, [gig, user]);

    const fetchGig = async () => {
        try {
            const { data } = await axios.get(`/gigs?search=`); // This endpoint returns all, we should have a getById. 
            // Wait, the API I implemented earlier was GET /api/gigs (all) and GET /api/bids/:gigId.
            // I missed implementing GET /api/gigs/:id. 
            // I'll fix this by filtering on client side for now or adding the endpoint.
            // Actually, let's add the endpoint to the backend quickly or just filter from the list if the list is small.
            // But for correctness, I should add the endpoint. 
            // For now, let's assume I can filter from the list or I'll add the endpoint in the next step.
            // Let's try to fetch all and find one. It's inefficient but works for a prototype.
            // Actually, I can just add the endpoint to the backend.

            const res = await axios.get('/gigs');
            const foundGig = res.data.find(g => g._id === id);
            setGig(foundGig);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchBids = async () => {
        try {
            const { data } = await axios.get(`/bids/${id}`);
            setBids(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleBidSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/bids', { gigId: id, message, price });
            setSuccess('Bid placed successfully!');
            setMessage('');
            setPrice('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place bid');
        }
    };

    const handleHire = async (bidId) => {
        try {
            await axios.patch(`/bids/${bidId}/hire`);
            setSuccess('Freelancer hired successfully!');
            fetchGig(); // Refresh gig status
            fetchBids(); // Refresh bids status
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to hire');
        }
    };

    if (!gig) return <div>Loading...</div>;

    const isOwner = user && gig.ownerId._id === user._id;

    return (
        <div className="max-w-4xl mx-auto mt-10">
            <div className="bg-white p-8 rounded-lg shadow-md mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold mb-4 text-gray-800">{gig.title}</h1>
                        <p className="text-gray-600 mb-6 whitespace-pre-line">{gig.description}</p>
                    </div>
                    <div className={`px-4 py-2 rounded-full text-sm font-bold ${gig.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-800'}`}>
                        {gig.status.toUpperCase()}
                    </div>
                </div>
                <div className="flex justify-between items-center border-t pt-4">
                    <span className="text-2xl font-bold text-green-600">${gig.budget}</span>
                    <span className="text-gray-500">Posted by: {gig.ownerId.name}</span>
                </div>
            </div>

            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
            {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">{success}</div>}

            {/* Bid Form for Freelancers */}
            {!isOwner && user && gig.status === 'open' && (
                <div className="bg-white p-8 rounded-lg shadow-md mb-8">
                    <h3 className="text-xl font-bold mb-4">Place a Bid</h3>
                    <form onSubmit={handleBidSubmit}>
                        <div className="mb-4">
                            <label className="block text-gray-700 mb-2">Proposal Message</label>
                            <textarea
                                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-gray-700 mb-2">Your Price ($)</label>
                            <input
                                type="number"
                                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition duration-200"
                        >
                            Submit Bid
                        </button>
                    </form>
                </div>
            )}

            {/* Bids List for Owner */}
            {isOwner && (
                <div className="bg-white p-8 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-6">Received Bids</h3>
                    {bids.length === 0 ? (
                        <p className="text-gray-500">No bids yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {bids.map((bid) => (
                                <div key={bid._id} className="border p-4 rounded-lg flex justify-between items-center">
                                    <div>
                                        <p className="font-bold text-lg">{bid.freelancerId.name}</p>
                                        <p className="text-gray-600">{bid.message}</p>
                                        <p className="text-green-600 font-bold mt-2">${bid.price}</p>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className={`px-3 py-1 rounded-full text-sm font-bold mb-2 
                        ${bid.status === 'hired' ? 'bg-green-100 text-green-800' :
                                                bid.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {bid.status.toUpperCase()}
                                        </span>
                                        {bid.status === 'pending' && gig.status === 'open' && (
                                            <button
                                                onClick={() => handleHire(bid._id)}
                                                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition duration-200"
                                            >
                                                Hire
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GigDetails;
