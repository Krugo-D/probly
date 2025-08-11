import axios from 'axios';
import { Market } from '../App';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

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
    const response = await api.get<MarketsResponse>('/markets');
    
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
