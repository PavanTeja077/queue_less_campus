import { useState } from 'react';
import { Star, CheckCircle, ArrowRight } from 'lucide-react';
import useQueueStore from '../../store/queueStore';

const FeedbackModal = ({ token, onDismiss }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const { submitFeedback, isLoading } = useQueueStore();

  if (!token) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitFeedback(token._id, rating, comment);
    if (onDismiss) onDismiss();
  };

  return (
    <div className="bg-gradient-to-br from-green-50 via-white to-blue-50 border-2 border-green-300 p-8 rounded-2xl shadow-xl max-w-lg mx-auto text-center animate-in fade-in zoom-in duration-300">
      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
        <CheckCircle className="w-10 h-10" />
      </div>

      <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold uppercase tracking-wider rounded-full mb-2">
        Service Completed
      </span>

      <h3 className="text-2xl font-black text-gray-900 mb-1">
        You've Been Served! 🎉
      </h3>
      <p className="text-sm text-gray-600 mb-6">
        Token <strong className="text-gray-900 font-bold">{token.tokenNumber}</strong> for <strong className="text-gray-900 font-bold">{token.serviceId?.name}</strong> has been completed.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5 text-left bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Rate Your Service Experience
          </label>
          <div className="flex items-center justify-center space-x-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 transition-transform hover:scale-125 focus:outline-none"
              >
                <Star
                  className={`w-8 h-8 ${
                    (hoverRating || rating) >= star
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-center text-xs font-semibold text-gray-500 mt-1">
            {rating === 5 && '⭐⭐⭐⭐⭐ Excellent & Fast!'}
            {rating === 4 && '⭐⭐⭐⭐ Great Experience'}
            {rating === 3 && '⭐⭐⭐ Average'}
            {rating === 2 && '⭐⭐ Below Expectations'}
            {rating === 1 && '⭐ Poor'}
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Comments or suggestions (optional):
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us about the counter staff and waiting time..."
            rows={2}
            className="w-full text-sm p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex space-x-3 pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-lg transition shadow-md disabled:bg-green-300"
          >
            {isLoading ? 'Submitting...' : 'Submit Feedback'}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="px-4 py-2.5 border border-gray-300 text-gray-600 hover:bg-gray-100 font-medium rounded-lg transition"
          >
            Done
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackModal;
