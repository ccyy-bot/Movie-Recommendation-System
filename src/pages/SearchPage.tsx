import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTMDBStore } from '@/contexts/TMDBProvider'
import MovieCard from '@/components/home/MovieCard'
import { Search, Loader2 } from 'lucide-react'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { searchResults, searchTotal, isSearching, loadSearchPage } = useTMDBStore()

  useEffect(() => {
    if (query) {
      loadSearchPage(query, 1)
    }
  }, [query, loadSearchPage])

  return (
    <div className="min-h-screen py-8 px-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <Search className="w-5 h-5 text-electric-purple" />
          搜索结果
        </h1>
        {query && (
          <p className="text-text-secondary text-sm">
            搜索 "{query}" — 共找到 {searchTotal.toLocaleString()} 部电影
          </p>
        )}
      </div>

      {isSearching ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-electric-purple animate-spin" />
        </div>
      ) : searchResults.length === 0 ? (
        <div className="text-center py-20">
          <Search className="w-12 h-12 text-text-secondary mx-auto mb-4 opacity-30" />
          <p className="text-text-secondary">未找到相关电影</p>
          <p className="text-text-secondary text-sm mt-1">试试其他关键词</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {searchResults.map((movie, i) => (
            <MovieCard key={movie.id} movie={movie} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
