import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type CoffeeItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
};

type FavoritesContextType = {
  favorites: CoffeeItem[];
  addToFavorites: (coffee: CoffeeItem) => void;
  removeFromFavorites: (coffeeId: number) => void;
  isFavorite: (coffeeId: number) => boolean;
};

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

type FavoritesProviderProps = {
  children: ReactNode;
};

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
  const [favorites, setFavorites] = useState<CoffeeItem[]>(() => {
    if (typeof window !== 'undefined') {
      const savedFavorites = localStorage.getItem('favorites');
      return savedFavorites ? JSON.parse(savedFavorites) : [];
    }
    return [];
  });

  // Salvar favoritos no localStorage sempre que houver alteração
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const addToFavorites = (coffee: CoffeeItem) => {
    setFavorites(prevFavorites => {
      // Verifica se o café já está nos favoritos
      const isAlreadyFavorite = prevFavorites.some(item => item.id === coffee.id);
      if (!isAlreadyFavorite) {
        return [...prevFavorites, coffee];
      }
      return prevFavorites;
    });
  };

  const removeFromFavorites = (coffeeId: number) => {
    setFavorites(prevFavorites => 
      prevFavorites.filter(coffee => coffee.id !== coffeeId)
    );
  };

  const isFavorite = (coffeeId: number) => {
    return favorites.some(coffee => coffee.id === coffeeId);
  };

  return (
    <FavoritesContext.Provider 
      value={{
        favorites,
        addToFavorites,
        removeFromFavorites,
        isFavorite
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites deve ser usado dentro de um FavoritesProvider');
  }
  return context;
};
