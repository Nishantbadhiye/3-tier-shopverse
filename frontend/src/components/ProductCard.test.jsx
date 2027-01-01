
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { createContext } from 'react'
import ProductCard from './ProductCard'


afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})


vi.mock('../App', async () => {
  const React = await import('react')
  return {
    AppContext: React.createContext(null),
  }
})

import { AppContext } from '../App'

const product = {
  id: 1,
  name: 'Wireless Headphones',
  category: 'Electronics',
  price: 80,
  original_price: 100,
  rating: 4.5,
  review_count: 1250,
  emoji: '🎧',
  badge: 'Best Seller',
  color: 'from-blue-200 to-blue-400',
}

function renderProductCard({
  user = { id: 10 },
  wishlist = [],
  addToCart = vi.fn(),
  toggleWishlist = vi.fn(),
  productData = product,
} = {}) {
  return render(
    <AppContext.Provider
      value={{ user, addToCart, wishlist, toggleWishlist }}
    >
      <ProductCard product={productData} />
    </AppContext.Provider>
  )
}

describe('ProductCard Component', () => {
  it('displays product information', () => {
    renderProductCard()

    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument()
    expect(screen.getByText('Electronics')).toBeInTheDocument()
    expect(screen.getByText('4.5')).toBeInTheDocument()
    expect(screen.getByText('$80.00')).toBeInTheDocument()
    expect(screen.getByText('$100.00')).toBeInTheDocument()
    expect(screen.getByText('Best Seller')).toBeInTheDocument()
  })

  it('calculates the discount percentage correctly', () => {
    renderProductCard()

    expect(screen.getByText('-20%')).toBeInTheDocument()
  })

  it('calls toggleWishlist when wishlist button is clicked', () => {
    const toggleWishlist = vi.fn()

    renderProductCard({ toggleWishlist })

    const buttons = screen.getAllByRole('button')
    fireEvent.click(buttons[0])

    expect(toggleWishlist).toHaveBeenCalledWith(product)
  })

  it('shows active wishlist styling when product is wishlisted', () => {
    renderProductCard({ wishlist: [product] })

    const wishlistButton = screen.getAllByRole('button')[0]

    expect(wishlistButton.className).toContain('from-pink-500')
  })

  it('allows logged-in users to add products to cart', () => {
    const addToCart = vi.fn()

    renderProductCard({ addToCart })

    const cartButtons = screen.getAllByTitle('Add to cart')

    fireEvent.click(cartButtons[0])

    expect(addToCart).toHaveBeenCalledWith(product.id)
  })

  it('disables cart buttons when user is not logged in', () => {
    renderProductCard({ user: null })

    const cartButtons = screen.getAllByTitle(
      'Sign in to add to cart'
    )

    expect(cartButtons).toHaveLength(2)

    cartButtons.forEach(button => {
      expect(button).toBeDisabled()
    })
  })

  it('does not display a discount when original price is missing', () => {
    renderProductCard({
      productData: { ...product, original_price: undefined },
    })

    expect(screen.queryByText('-20%')).not.toBeInTheDocument()
  })

  it('uses the default emoji when product emoji is missing', () => {
    renderProductCard({
      productData: { ...product, emoji: undefined },
    })

    expect(screen.getByText('🛍️')).toBeInTheDocument()
  })

  it('does not display a badge when badge is missing', () => {
    renderProductCard({
      productData: { ...product, badge: undefined },
    })

    expect(screen.queryByText('Best Seller')).not.toBeInTheDocument()
  })
})

