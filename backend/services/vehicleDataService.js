const axios = require('axios');
const VehicleData = require('../models/VehicleData');

class VehicleDataService {
  constructor() {
    // NHTSA API - Free and reliable
    this.baseUrl = 'https://vpic.nhtsa.dot.gov/api';
    this.carQueryUrl = 'https://www.carqueryapi.com/api/0.3';
  }

  // Fetch all makes from NHTSA API
  async fetchMakes(type = 'car') {
    try {
      // For cars, bikes, trucks - we use different endpoints
      const response = await axios.get(
        `${this.baseUrl}/vehicles/GetAllMakes?format=json`
      );
      
      let makes = response.data.Results || [];
      
      // Filter by vehicle type if needed (NHTSA has all types)
      // For bikes and trucks, we need to filter differently
      if (type === 'bike') {
        // Filter motorcycle related makes
        const bikeBrands = ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'Ducati', 'BMW', 'Harley-Davidson', 'Royal Enfield', 'KTM', 'Triumph'];
        makes = makes.filter(m => bikeBrands.some(b => m.Make_Name.includes(b)));
      } else if (type === 'truck') {
        // Filter truck related makes
        const truckBrands = ['Tata', 'Mahindra', 'Ashok Leyland', 'Volvo', 'Scania', 'Mercedes', 'MAN', 'Isuzu', 'Eicher', 'BharatBenz'];
        makes = makes.filter(m => truckBrands.some(b => m.Make_Name.includes(b)));
      }
      
      return makes.map(m => ({
        id: m.Make_ID,
        name: m.Make_Name
      }));
    } catch (error) {
      console.error('Error fetching makes:', error);
      // Fallback to local data if API fails
      return this.getLocalMakes(type);
    }
  }

  // Fetch models for a specific make from NHTSA API
  async fetchModels(makeName, type = 'car') {
    try {
      const response = await axios.get(
        `${this.baseUrl}/vehicles/GetModelsForMake/${encodeURIComponent(makeName)}?format=json`
      );
      
      let models = response.data.Results || [];
      
      // Filter models by type if needed
      if (type === 'bike') {
        const bikeKeywords = ['Motorcycle', 'Scooter', 'Moped', 'ATV', 'Dirt Bike'];
        models = models.filter(m => 
          bikeKeywords.some(keyword => m.Model_Name.includes(keyword))
        );
      } else if (type === 'truck') {
        const truckKeywords = ['Truck', 'Cargo', 'Transit', 'Bus', 'Heavy'];
        models = models.filter(m => 
          truckKeywords.some(keyword => m.Model_Name.includes(keyword))
        );
      }
      
      return models.map(m => ({
        id: m.Model_ID,
        name: m.Model_Name
      }));
    } catch (error) {
      console.error('Error fetching models:', error);
      return [];
    }
  }

  // Get specific vehicle details
  async getVehicleDetails(make, model, year) {
    try {
      // NHTSA doesn't have detailed specs, use CarQuery API
      const response = await axios.get(
        `${this.carQueryUrl}/?callback=?&cmd=getTrims&make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&year=${year}`
      );
      
      // Handle JSONP response
      const jsonpData = response.data;
      const jsonData = jsonpData.replace(/^.*?\((.*)\);?$/, '$1');
      const data = JSON.parse(jsonData);
      
      return data.Trims || [];
    } catch (error) {
      console.error('Error fetching vehicle details:', error);
      return null;
    }
  }

  // Local fallback data (common Indian vehicles)
  getLocalMakes(type = 'car') {
    const localData = {
      car: [
        'Toyota', 'Honda', 'Hyundai', 'Maruti Suzuki', 'Kia', 
        'Mahindra', 'Tata', 'Ford', 'Nissan', 'Volkswagen',
        'BMW', 'Mercedes-Benz', 'Audi', 'Jeep', 'MG', 'Skoda'
      ],
      bike: [
        'Hero', 'Honda', 'TVS', 'Bajaj', 'Royal Enfield', 
        'Yamaha', 'Suzuki', 'KTM', 'Ducati', 'Harley-Davidson'
      ],
      truck: [
        'Tata', 'Mahindra', 'Ashok Leyland', 'BharatBenz', 
        'Eicher', 'Volvo', 'Scania'
      ]
    };
    
    return localData[type] || localData.car;
  }

  // Get local models for a make
  getLocalModels(make) {
    const localModels = {
      'Toyota': ['Camry', 'Corolla', 'Fortuner', 'Innova', 'Land Cruiser', 'Prius', 'Rav4', 'Yaris'],
      'Honda': ['Accord', 'Amaze', 'City', 'Civic', 'CR-V', 'Jazz', 'Pilot', 'WR-V'],
      'Hyundai': ['Accent', 'Alcazar', 'Aura', 'Creta', 'Elantra', 'Grand i10', 'i20', 'Santro', 'Tucson', 'Verna'],
      'Maruti Suzuki': ['Alto', 'Baleno', 'Brezza', 'Celerio', 'Ciaz', 'Ertiga', 'Grand Vitara', 'Ignis', 'Swift', 'SX4'],
      'Kia': ['Carnival', 'Carens', 'EV6', 'Sonet', 'Seltos', 'Sportage', 'Telluride'],
      'Mahindra': ['Bolero', 'KUV100', 'Marazzo', 'Scorpio', 'Thar', 'XUV300', 'XUV500', 'XUV700'],
      'Tata': ['Altroz', 'Harrier', 'Hexa', 'Nexon', 'Punch', 'Safari', 'Sumo', 'Tiago', 'Tigor'],
      'BMW': ['1 Series', '2 Series', '3 Series', '4 Series', '5 Series', '6 Series', '7 Series', 'X3', 'X5', 'X7'],
      'Mercedes-Benz': ['A-Class', 'C-Class', 'E-Class', 'S-Class', 'GLA', 'GLC', 'GLE', 'GLS', 'G-Class'],
      'Audi': ['A3', 'A4', 'A6', 'A8', 'Q3', 'Q5', 'Q7', 'Q8', 'RS6'],
      'Hero': ['Achiever', 'Glamour', 'HF Deluxe', 'Passion', 'Splendor', 'XPulse'],
      'Royal Enfield': ['Bullet', 'Classic', 'Continental GT', 'Himalayan', 'Interceptor', 'Meteor'],
      'Yamaha': ['FZ', 'MT', 'R15', 'Ray', 'YZF'],
      'Bajaj': ['Avenger', 'CT 100', 'Dominar', 'Pulsar', 'Platina'],
      'Tata Trucks': ['Ace', '407', 'LPT', 'SFC', 'Ultra', 'Xenon'],
      'Ashok Leyland': ['Boss', 'Dost', 'Ecomet', 'Partner', 'Super ACE'],
      'Eicher': ['3.5T', 'Pro 3010', 'Pro 3015', 'Pro 6015', 'Skyline']
    };
    
    return localModels[make] || [];
  }
}

module.exports = new VehicleDataService();