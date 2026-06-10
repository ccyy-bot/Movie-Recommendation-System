import { create } from 'zustand'
import type { Review, MovieRatingAggregate } from '@/types'
import { addReview, deleteReview, getMyReviewForMovie, getGlobalMovieReviews, getMovieRatingAggregate } from '@/services/userDataService'

interface ReviewState {
  myReviewForMovie: (movieId: string) => Review | undefined
  submitReview: (movieId: string, rating: number, content: string) => Promise<Review>
  removeReview: (reviewId: string) => Promise<void>
  getMovieReviews: (movieId: string) => Review[]
  getRatingAggregate: (movieId: string) => MovieRatingAggregate
}

export const useReviewStore = create<ReviewState>(() => ({
  myReviewForMovie: (movieId) => getMyReviewForMovie(movieId),

  submitReview: async (movieId, rating, content) => {
    return addReview(movieId, rating, content)
  },

  removeReview: async (reviewId) => {
    await deleteReview(reviewId)
  },

  getMovieReviews: (movieId) => {
    return getGlobalMovieReviews(movieId)
  },

  getRatingAggregate: (movieId) => {
    return getMovieRatingAggregate(movieId)
  },
}))