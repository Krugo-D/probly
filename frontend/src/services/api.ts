import axios from 'axios';
import { Market } from '../App';

// Use Railway backend in production, localhost in development
const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'production' 
    ? 'https://predictionhub-production.up.railway.app' 
    : 'http://localhost:3001');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export interface MarketsResponse {
  markets: Market[];
  lastUpdate: Date | null;
}

export const fetchMarkets = async (): Promise<MarketsResponse> => {
  try {
    console.log('Fetching markets from API...');
    const response = await api.get<MarketsResponse>('/markets');
    
    console.log('API Response received:', response.data);
    console.log('Number of markets:', response.data.markets?.length || 0);
    
    // Convert lastUpdate string back to Date object
    if (response.data.lastUpdate) {
      response.data.lastUpdate = new Date(response.data.lastUpdate);
    }
    
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error('Failed to fetch markets');
  }
};

export const fetchMarket = async (id: string): Promise<Market> => {
  try {
    const response = await api.get<Market>(`/markets/${id}`);
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error(`Failed to fetch market ${id}`);
  }
};
