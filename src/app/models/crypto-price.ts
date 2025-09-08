export interface CryptoPrice {
    /** ID único do registro no banco de dados */
    id: number;
    
    /** Símbolo da criptomoeda (ex: btc, eth, ada) */
    symbol: string;
    
    /** Nome completo da criptomoeda (ex: Bitcoin, Ethereum) */
    name: string;
    
    /** Preço atual em USD */
    currentPrice: number;
    
    /** Capitalização de mercado em USD */
    marketCap: number;
    
    /** Variação de preço nas últimas 24 horas em USD */
    priceChange24h: number;
    
    /** Percentual de variação nas últimas 24 horas */
    priceChangePercentage24h: number;
    
    /** Data e hora da última atualização do preço */
    lastUpdated: string;
    
    /** Data e hora de criação do registro no banco */
    createdAt: string;
}

/** Response da API CoinGecko para /coins/markets */
export interface CoinGeckoMarketData {
    id: string;
    symbol: string;
    name: string;
    image: string;
    current_price: number;
    market_cap: number;
    market_cap_rank: number;
    fully_diluted_valuation: number;
    total_volume: number;
    high_24h: number;
    low_24h: number;
    price_change_24h: number;
    price_change_percentage_24h: number;
    market_cap_change_24h: number;
    market_cap_change_percentage_24h: number;
    circulating_supply: number;
    total_supply: number;
    max_supply: number;
    ath: number;
    ath_change_percentage: number;
    ath_date: string;
    roi: any;
    last_updated: string;
}

/** Response padrão da API */
export interface ApiResponse<T> {
    data: T;
    message?: string;
    success: boolean;
    timestamp: string;
}

/** Filtros para consulta de preços */
export interface PriceFilter {
    symbols?: string[];
    fromDate?: string;
    toDate?: string;
    limit?: number;
    offset?: number;
}

/** Estatísticas agregadas */
export interface PriceStatistics {
    averagePrice: number;
    minPrice: number;
    maxPrice: number;
    totalCount: number;
    priceChange24h: number;
}