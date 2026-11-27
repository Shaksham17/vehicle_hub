import mongoose from 'mongoose';
import VehicleData from '../models/VehicleData.js';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

class ParseService {
  constructor() {
    this.apiKey = process.env.PARSE_API_KEY;
    this.baseUrl = process.env.PARSE_API_URL || 'https://api.parse.bot';
    this.headers = {
      'x-api-key': this.apiKey,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Search used cars on CarDekho
   */
  async searchCarDekho(city = 'mumbai', page = 1, limit = 20) {
    try {
      console.log(`🔍 Searching CarDekho for ${city} (page ${page})`);
      
      const response = await axios.get(
        `${this.baseUrl}/cardekho/usedcars/search`,
        {
          headers: this.headers,
          params: { city, page, limit }
        }
      );

      console.log(`✅ Found ${response.data?.cars?.length || 0} cars`);
      return response.data;
      
    } catch (error) {
      console.error('❌ CarDekho search error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Get CarDekho car details
   */
  async getCarDekhoDetails(skuId) {
    try {
      console.log(`📋 Fetching CarDekho details for ${skuId}`);
      
      const response = await axios.get(
        `${this.baseUrl}/cardekho/usedcars/details`,
        {
          headers: this.headers,
          params: { skuId }
        }
      );
      
      return response.data;
      
    } catch (error) {
      console.error('❌ Detail fetch error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Search Cars24 listings
   */
  async searchCars24(city = 'delhi', page = 1) {
    try {
      console.log(`🔍 Searching Cars24 for ${city} (page ${page})`);
      
      const response = await axios.get(
        `${this.baseUrl}/cars24/search`,
        {
          headers: this.headers,
          params: { city, page }
        }
      );

      console.log(`✅ Found ${response.data?.cars?.length || 0} cars`);
      return response.data;
      
    } catch (error) {
      console.error('❌ Cars24 search error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Transform CarDekho data
   */
  transformCarDekho(car) {
    return {
      make: car.brand || car.model?.split(' ')[0] || 'Unknown',
      model: car.model || 'Unknown',
      type: 'car',
      year: parseInt(car.year) || 0,
      price: this.parsePrice(car.price || car.formatted_price),
      mileage: this.parseMileage(car.km),
      fuelType: car.fuel_type,
      transmission: car.transmission,
      location: car.city || '',
      images: car.image ? [car.image] : [],
      source: 'CarDekho-Parse',
      sourceUrl: car.url,
      listingId: car.sku_id || car.id,
      processedAt: new Date()
    };
  }

  /**
   * Transform Cars24 data
   */
  transformCars24(car) {
    return {
      make: car.brand || car.model?.split(' ')[0] || 'Unknown',
      model: car.model || 'Unknown',
      type: 'car',
      year: parseInt(car.year) || 0,
      price: this.parsePrice(car.price || car.listing_price),
      mileage: this.parseMileage(car.km || car.odometer?.display),
      fuelType: car.fuel_type,
      transmission: car.transmission || car.transmission_type?.display,
      location: car.city || '',
      images: car.image ? [car.image] : [],
      source: 'Cars24-Parse',
      sourceUrl: car.url,
      listingId: car.id || car.sku_id,
      processedAt: new Date()
    };
  }

  parsePrice(price) {
    if (!price) return 0;
    if (typeof price === 'number') return price;
    const cleaned = String(price).replace(/[^0-9.]/g, '');
    return parseFloat(cleaned) || 0;
  }

  parseMileage(mileage) {
    if (!mileage) return 0;
    if (typeof mileage === 'number') return mileage;
    const cleaned = String(mileage).replace(/[^0-9]/g, '');
    return parseInt(cleaned) || 0;
  }

  /**
   * Sync from CarDekho
   */
  async syncCarDekho(city = 'mumbai', pages = 3) {
    await this.connectDB();
    let total = 0;
    
    for (let page = 1; page <= pages; page++) {
      const data = await this.searchCarDekho(city, page);
      const cars = data.cars || [];
      
      for (const car of cars) {
        const transformed = this.transformCarDekho(car);
        await this.saveVehicle(transformed);
        total++;
      }
      
      console.log(`📊 Page ${page}: ${cars.length} cars, Total: ${total}`);
    }
    
    await this.disconnectDB();
    return { success: true, count: total };
  }

  /**
   * Sync from Cars24
   */
  async syncCars24(city = 'delhi', pages = 3) {
    await this.connectDB();
    let total = 0;
    
    for (let page = 1; page <= pages; page++) {
      const data = await this.searchCars24(city, page);
      const cars = data.cars || [];
      
      for (const car of cars) {
        const transformed = this.transformCars24(car);
        await this.saveVehicle(transformed);
        total++;
      }
      
      console.log(`📊 Page ${page}: ${cars.length} cars, Total: ${total}`);
    }
    
    await this.disconnectDB();
    return { success: true, count: total };
  }

  /**
   * Database helpers
   */
  async connectDB() {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ Connected to MongoDB');
    }
  }

  async disconnectDB() {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('✅ Disconnected from MongoDB');
    }
  }

  async saveVehicle(data) {
    try {
      const existing = await VehicleData.findOne({
        listingId: data.listingId,
        source: data.source
      });
      
      if (existing) {
        await VehicleData.findByIdAndUpdate(existing._id, data);
      } else {
        await VehicleData.create(data);
      }
    } catch (error) {
      console.error('❌ Save error:', error);
    }
  }
}

export default new ParseService();