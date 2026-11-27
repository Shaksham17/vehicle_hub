class PricePredictor {
    constructor() {
      // Price factors based on vehicle type
      this.basePrices = {
        car: 800000,
        bike: 150000,
        truck: 1200000
      };
  
      // Depreciation rates per year
      this.depreciationRates = {
        car: 0.08,
        bike: 0.10,
        truck: 0.07
      };
  
      // Mileage depreciation per km
      this.mileageCosts = {
        car: 0.15,
        bike: 0.10,
        truck: 0.20
      };
  
      // Make brand value multipliers
      this.brandMultipliers = {
        luxury: {
          'BMW': 1.3,
          'Mercedes-Benz': 1.3,
          'Audi': 1.25,
          'Jaguar': 1.25,
          'Land Rover': 1.2,
          'Porsche': 1.4,
          'Volvo': 1.15,
          'Lexus': 1.2,
          'Tesla': 1.3
        },
        premium: {
          'Toyota': 1.1,
          'Honda': 1.08,
          'Hyundai': 1.05,
          'Kia': 1.05,
          'Volkswagen': 1.08,
          'Skoda': 1.05
        },
        standard: {
          'Maruti Suzuki': 1.0,
          'Mahindra': 0.98,
          'Tata': 0.95,
          'Ford': 1.0,
          'Nissan': 0.97,
          'Renault': 0.95,
          'MG': 0.98,
          'Jeep': 1.02
        }
      };
  
      // Model popularity factors (higher = more demand)
      this.modelPopularity = {
        // Cars
        'Swift': 1.15,
        'Baleno': 1.12,
        'Creta': 1.18,
        'Seltos': 1.15,
        'XUV700': 1.12,
        'Harrier': 1.1,
        'Fortuner': 1.25,
        'Innova': 1.2,
        'City': 1.12,
        'Civic': 1.08,
        'Camry': 1.05,
        
        // Bikes
        'Splendor': 1.15,
        'Pulsar': 1.12,
        'Apache': 1.1,
        'R15': 1.15,
        'Classic': 1.2,
        'Bullet': 1.15,
        'Himalayan': 1.1,
        'Dominar': 1.08,
        
        // Trucks - less variation
        'LPT': 1.05,
        'Ace': 1.08,
        'Dost': 1.05,
        'Boss': 1.05
      };
    }
  
    // Get brand category
    getBrandCategory(make) {
      for (const [category, brands] of Object.entries(this.brandMultipliers)) {
        if (brands[make]) return category;
      }
      return 'standard';
    }
  
    // Get brand multiplier
    getBrandMultiplier(make) {
      for (const [category, brands] of Object.entries(this.brandMultipliers)) {
        if (brands[make]) return brands[make];
      }
      return 1.0;
    }
  
    // Get model popularity factor
    getModelFactor(model) {
      return this.modelPopularity[model] || 1.0;
    }
  
    // Predict price using ML-like approach
    predictPrice(data) {
      const { 
        type, 
        make, 
        model, 
        year, 
        mileage, 
        condition, 
        engineSize, 
        fuelType, 
        transmission, 
        color, 
        ownerCount, 
        isAccidentFree, 
        insuranceValid, 
        serviceHistory 
      } = data;
  
      const currentYear = new Date().getFullYear();
      const age = currentYear - year;
  
      // 1. Start with base price
      let price = this.basePrices[type] || 500000;
  
      // 2. Apply brand multiplier
      const brandMultiplier = this.getBrandMultiplier(make);
      price *= brandMultiplier;
  
      // 3. Apply model popularity
      const modelFactor = this.getModelFactor(model);
      price *= modelFactor;
  
      // 4. Age depreciation
      const depRate = this.depreciationRates[type] || 0.08;
      let ageFactor = 1 - (depRate * age);
      ageFactor = Math.max(ageFactor, 0.2);
      price *= ageFactor;
  
      // 5. Mileage depreciation
      const mileageCost = this.mileageCosts[type] || 0.15;
      let mileageDeduction = mileage * mileageCost;
      
      // Mileage adjustment - more deduction for higher mileage
      if (mileage > 50000) mileageDeduction *= 1.2;
      if (mileage > 100000) mileageDeduction *= 1.5;
      if (mileage > 150000) mileageDeduction *= 2.0;
      
      price = Math.max(price - mileageDeduction, 0);
  
      // 6. Condition bonus/penalty
      const conditionFactors = {
        excellent: 1.15,
        good: 1.05,
        fair: 0.95,
        poor: 0.80
      };
      price *= conditionFactors[condition] || 1.0;
  
      // 7. Engine size adjustment (if provided)
      if (engineSize) {
        if (engineSize > 2.0) price *= 1.1;
        if (engineSize > 3.0) price *= 1.15;
        if (engineSize < 1.2) price *= 0.95;
      }
  
      // 8. Fuel type adjustment
      if (fuelType) {
        const fuelFactors = {
          electric: 1.2,
          hybrid: 1.15,
          petrol: 1.0,
          diesel: 1.05,
          cng: 0.95
        };
        price *= fuelFactors[fuelType] || 1.0;
      }
  
      // 9. Transmission adjustment
      if (transmission) {
        const transmissionFactors = {
          automatic: 1.1,
          cvt: 1.05,
          semi_automatic: 1.02,
          manual: 1.0
        };
        price *= transmissionFactors[transmission] || 1.0;
      }
  
      // 10. Color adjustment (premium colors)
      if (color) {
        const premiumColors = ['metallic', 'pearl', 'matte', 'custom'];
        if (premiumColors.some(c => color.toLowerCase().includes(c))) {
          price *= 1.03;
        }
      }
  
      // 11. Owner count adjustment
      const ownerFactor = ownerCount === 1 ? 1.0 : ownerCount === 2 ? 0.95 : 0.90;
      price *= ownerFactor;
  
      // 12. Accident history
      if (!isAccidentFree) price *= 0.85;
  
      // 13. Insurance validity
      if (!insuranceValid) price *= 0.95;
  
      // 14. Service history
      if (!serviceHistory) price *= 0.95;
  
      // 15. Final adjustments - round to nearest 1000
      price = Math.round(price / 1000) * 1000;
  
      // Ensure minimum price
      const minPrices = { car: 50000, bike: 10000, truck: 100000 };
      price = Math.max(price, minPrices[type] || 10000);
  
      // Calculate confidence score based on available data
      let confidenceScore = 70; // Base confidence
  
      // Increase confidence with more data points
      if (make && model) confidenceScore += 10;
      if (engineSize) confidenceScore += 5;
      if (fuelType) confidenceScore += 5;
      if (transmission) confidenceScore += 5;
      if (color) confidenceScore += 3;
      if (isAccidentFree !== undefined) confidenceScore += 5;
      if (insuranceValid !== undefined) confidenceScore += 3;
      if (serviceHistory !== undefined) confidenceScore += 3;
  
      // Decrease confidence for older vehicles
      if (age > 10) confidenceScore -= 10;
      if (age > 15) confidenceScore -= 10;
  
      confidenceScore = Math.min(Math.max(confidenceScore, 40), 95);
  
      return {
        price,
        confidence: confidenceScore,
        range: {
          min: Math.round(price * 0.85 / 1000) * 1000,
          max: Math.round(price * 1.15 / 1000) * 1000
        },
        factors: {
          age,
          brandMultiplier,
          modelFactor,
          conditionFactor: conditionFactors[condition] || 1.0,
          depreciationRate: depRate,
          mileageDeduction: Math.round(mileageDeduction)
        }
      };
    }
  }
  
  module.exports = new PricePredictor();