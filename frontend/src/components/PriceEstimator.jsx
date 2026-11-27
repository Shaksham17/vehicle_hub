import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCar, FaMotorcycle, FaTruck, FaChartLine, 
  FaRupeeSign, FaInfoCircle, FaCheckCircle, FaSearch,
  FaTools, FaCog, FaGasPump, FaUsers, FaShieldAlt,
  FaLeaf, FaCalendar, FaTachometerAlt, FaSpinner
} from 'react-icons/fa';
import '../styles/PriceEstimator.css';

const PriceEstimator = ({ onPriceSelect, initialData }) => {
  const [vehicleType, setVehicleType] = useState(initialData?.type || 'car');
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [selectedMake, setSelectedMake] = useState(initialData?.make || '');
  const [selectedModel, setSelectedModel] = useState(initialData?.model || '');
  const [year, setYear] = useState(initialData?.year || new Date().getFullYear() - 3);
  const [mileage, setMileage] = useState(initialData?.mileage || '');
  const [condition, setCondition] = useState(initialData?.condition || 'good');
  const [engineSize, setEngineSize] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [transmission, setTransmission] = useState('');
  const [ownerCount, setOwnerCount] = useState(1);
  const [isAccidentFree, setIsAccidentFree] = useState(true);
  const [insuranceValid, setInsuranceValid] = useState(true);
  const [serviceHistory, setServiceHistory] = useState(true);
  const [estimatedPrice, setEstimatedPrice] = useState(null);
  const [priceRange, setPriceRange] = useState(null);
  const [marketComparison, setMarketComparison] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [loadingMakes, setLoadingMakes] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  // Fetch makes when vehicle type changes
  useEffect(() => {
    fetchMakes();
  }, [vehicleType]);

  // Fetch models when make changes
  useEffect(() => {
    if (selectedMake) {
      fetchModels(selectedMake);
    } else {
      setModels([]);
      setSelectedModel('');
    }
  }, [selectedMake, vehicleType]);

  const fetchMakes = async () => {
    setLoadingMakes(true);
    setMakes([]);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        setLoadingMakes(false);
        return;
      }

      const response = await fetch(`http://localhost:5001/api/price-estimator/makes?type=${vehicleType}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.makes) {
        setMakes(data.makes);
      } else {
        setMakes([]);
      }
    } catch (error) {
      console.error('Error fetching makes:', error);
      // Fallback to local makes
      const fallbackMakes = getFallbackMakes(vehicleType);
      setMakes(fallbackMakes);
    } finally {
      setLoadingMakes(false);
    }
  };

  const fetchModels = async (make) => {
    setLoadingModels(true);
    setModels([]);
    setSelectedModel('');
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        setLoadingModels(false);
        return;
      }

      const response = await fetch(`http://localhost:5001/api/price-estimator/models/${encodeURIComponent(make)}?type=${vehicleType}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.models) {
        setModels(data.models);
      } else {
        setModels([]);
      }
    } catch (error) {
      console.error('Error fetching models:', error);
      // Fallback to local models
      const fallbackModels = getFallbackModels(make);
      setModels(fallbackModels);
    } finally {
      setLoadingModels(false);
    }
  };

  // Fallback makes if API fails
  const getFallbackMakes = (type) => {
    const makes = {
      car: [
        { id: '1', name: 'Toyota' },
        { id: '2', name: 'Honda' },
        { id: '3', name: 'Hyundai' },
        { id: '4', name: 'Maruti Suzuki' },
        { id: '5', name: 'Kia' },
        { id: '6', name: 'Mahindra' },
        { id: '7', name: 'Tata' },
        { id: '8', name: 'Ford' },
        { id: '9', name: 'BMW' },
        { id: '10', name: 'Mercedes-Benz' },
        { id: '11', name: 'Audi' },
        { id: '12', name: 'Volkswagen' }
      ],
      bike: [
        { id: '1', name: 'Hero' },
        { id: '2', name: 'Honda' },
        { id: '3', name: 'TVS' },
        { id: '4', name: 'Bajaj' },
        { id: '5', name: 'Royal Enfield' },
        { id: '6', name: 'Yamaha' },
        { id: '7', name: 'Suzuki' },
        { id: '8', name: 'KTM' }
      ],
      truck: [
        { id: '1', name: 'Tata' },
        { id: '2', name: 'Mahindra' },
        { id: '3', name: 'Ashok Leyland' },
        { id: '4', name: 'BharatBenz' },
        { id: '5', name: 'Eicher' },
        { id: '6', name: 'Volvo' }
      ]
    };
    return makes[type] || makes.car;
  };

  // Fallback models if API fails
  const getFallbackModels = (make) => {
    const models = {
      'Toyota': [{ id: '1', name: 'Camry' }, { id: '2', name: 'Corolla' }, { id: '3', name: 'Fortuner' }, { id: '4', name: 'Innova' }],
      'Honda': [{ id: '1', name: 'City' }, { id: '2', name: 'Civic' }, { id: '3', name: 'CR-V' }, { id: '4', name: 'Amaze' }],
      'Hyundai': [{ id: '1', name: 'Creta' }, { id: '2', name: 'i20' }, { id: '3', name: 'Verna' }, { id: '4', name: 'Tucson' }],
      'Maruti Suzuki': [{ id: '1', name: 'Swift' }, { id: '2', name: 'Baleno' }, { id: '3', name: 'Brezza' }, { id: '4', name: 'Ertiga' }],
      'Kia': [{ id: '1', name: 'Seltos' }, { id: '2', name: 'Sonet' }, { id: '3', name: 'Carens' }],
      'Mahindra': [{ id: '1', name: 'XUV700' }, { id: '2', name: 'Scorpio' }, { id: '3', name: 'Thar' }],
      'Tata': [{ id: '1', name: 'Harrier' }, { id: '2', name: 'Nexon' }, { id: '3', name: 'Safari' }],
      'BMW': [{ id: '1', name: '3 Series' }, { id: '2', name: '5 Series' }, { id: '3', name: 'X5' }],
      'Hero': [{ id: '1', name: 'Splendor' }, { id: '2', name: 'XPulse' }, { id: '3', name: 'Glamour' }],
      'Royal Enfield': [{ id: '1', name: 'Classic' }, { id: '2', name: 'Bullet' }, { id: '3', name: 'Himalayan' }],
      'Yamaha': [{ id: '1', name: 'R15' }, { id: '2', name: 'FZ' }, { id: '3', name: 'MT' }]
    };
    return models[make] || [];
  };

  const handleEstimate = async () => {
    // Validate inputs
    if (!selectedMake || !selectedModel) {
      setError('Please select vehicle make and model');
      return;
    }

    if (!mileage || parseInt(mileage) < 0) {
      setError('Please enter a valid mileage');
      return;
    }

    if (!year || parseInt(year) < 1900 || parseInt(year) > currentYear) {
      setError('Please enter a valid year');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Please login to use the price estimator');
        setLoading(false);
        return;
      }

      const requestData = {
        type: vehicleType,
        make: selectedMake,
        model: selectedModel,
        year: parseInt(year),
        mileage: parseInt(mileage),
        condition,
        engineSize: engineSize || undefined,
        fuelType: fuelType || undefined,
        transmission: transmission || undefined,
        ownerCount,
        isAccidentFree,
        insuranceValid,
        serviceHistory
      };

      const response = await fetch('http://localhost:5001/api/price-estimator/estimate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to estimate price');
      }

      setEstimatedPrice(data.estimatedPrice);
      setPriceRange(data.priceRange);
      setMarketComparison(data.marketComparison);
      setBreakdown(data.breakdown);
      setConfidence(data.confidence);

      // Auto-select the estimated price
      if (onPriceSelect) {
        onPriceSelect(data.estimatedPrice);
      }

    } catch (err) {
      console.error('Price estimation error:', err);
      setError(err.message || 'Failed to estimate price. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    const icons = { car: FaCar, bike: FaMotorcycle, truck: FaTruck };
    return icons[type] || FaCar;
  };

  const getTypeColor = (type) => {
    const colors = { car: '#f97316', bike: '#3b82f6', truck: '#10b981' };
    return colors[type] || '#f97316';
  };

  const TypeIcon = getTypeIcon(vehicleType);
  const typeColor = getTypeColor(vehicleType);

  const conditions = [
    { value: 'excellent', label: 'Excellent', emoji: '🌟', desc: 'Like new' },
    { value: 'good', label: 'Good', emoji: '👍', desc: 'Regular use' },
    { value: 'fair', label: 'Fair', emoji: '👌', desc: 'Some wear' },
    { value: 'poor', label: 'Poor', emoji: '🔧', desc: 'Needs repairs' }
  ];

  const fuelTypes = ['petrol', 'diesel', 'electric', 'hybrid', 'cng'];
  const transmissionTypes = ['manual', 'automatic', 'cvt', 'semi-automatic'];

  const filteredMakes = makes.filter(make => 
    make.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Reset function
  const resetEstimator = () => {
    setEstimatedPrice(null);
    setPriceRange(null);
    setMarketComparison(null);
    setBreakdown(null);
    setShowDetails(false);
    setError('');
  };

  return (
    <motion.div 
      className="price-estimator"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="estimator-header">
        <h3>
          <FaChartLine className="header-icon" style={{ color: typeColor }} />
          Smart Price Estimator
        </h3>
        <p>Get an accurate price based on your vehicle's details</p>
      </div>

      <div className="estimator-form">
        {/* Vehicle Type Selector */}
        <div className="form-group">
          <label>Vehicle Type</label>
          <div className="type-selector">
            {['car', 'bike', 'truck'].map((type) => {
              const Icon = getTypeIcon(type);
              const isSelected = vehicleType === type;
              const color = getTypeColor(type);
              
              return (
                <button
                  key={type}
                  className={`type-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    setVehicleType(type);
                    setSelectedMake('');
                    setSelectedModel('');
                    setSearchTerm('');
                    resetEstimator();
                  }}
                  style={{
                    borderColor: isSelected ? color : 'rgba(255,255,255,0.05)',
                    background: isSelected ? `${color}15` : 'rgba(255,255,255,0.02)'
                  }}
                >
                  <Icon style={{ color: isSelected ? color : '#64748b' }} />
                  <span style={{ color: isSelected ? color : '#94a3b8' }}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Make Selection with Search */}
        <div className="form-group">
          <label>Make</label>
          <div className="search-select-container">
            <div className="search-input-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder={loadingMakes ? "Loading makes..." : "Search for a make..."}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                className="search-select-input"
                disabled={loadingMakes}
              />
              {loadingMakes && <FaSpinner className="spinner-icon" />}
            </div>
            {showDropdown && (
              <div className="search-select-dropdown">
                {loadingMakes ? (
                  <div className="search-select-empty">Loading makes...</div>
                ) : filteredMakes.length > 0 ? (
                  filteredMakes.map((make) => (
                    <div
                      key={make.id || make.name}
                      className={`search-select-item ${selectedMake === make.name ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedMake(make.name);
                        setSearchTerm(make.name);
                        setSelectedModel('');
                        setShowDropdown(false);
                        resetEstimator();
                      }}
                    >
                      {make.name}
                    </div>
                  ))
                ) : (
                  <div className="search-select-empty">No makes found</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Model Selection */}
        <div className="form-group">
          <label>Model</label>
          <select 
            value={selectedModel} 
            onChange={(e) => {
              setSelectedModel(e.target.value);
              resetEstimator();
            }}
            className="estimator-select"
            disabled={!selectedMake || loadingModels}
          >
            <option value="">
              {loadingModels ? 'Loading models...' : selectedMake ? 'Select Model' : 'Select a make first'}
            </option>
            {models.map((model) => (
              <option key={model.id || model.name} value={model.name}>
                {model.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          {/* Year Selection */}
          <div className="form-group">
            <label>
              <FaCalendar className="field-icon" /> Year
            </label>
            <select 
              value={year} 
              onChange={(e) => {
                setYear(parseInt(e.target.value));
                resetEstimator();
              }}
              className="estimator-select"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Mileage Input */}
          <div className="form-group">
            <label>
              <FaTachometerAlt className="field-icon" /> Mileage (km)
            </label>
            <input
              type="number"
              value={mileage}
              onChange={(e) => {
                setMileage(e.target.value);
                resetEstimator();
              }}
              min="0"
              className="estimator-input"
              placeholder="e.g., 30000"
            />
          </div>
        </div>

        {/* Condition Selector */}
        <div className="form-group">
          <label>Vehicle Condition</label>
          <div className="condition-selector">
            {conditions.map((c) => (
              <button
                key={c.value}
                className={`condition-btn ${condition === c.value ? 'selected' : ''}`}
                onClick={() => {
                  setCondition(c.value);
                  resetEstimator();
                }}
                style={{
                  borderColor: condition === c.value ? typeColor : 'rgba(255,255,255,0.05)',
                  background: condition === c.value ? `${typeColor}15` : 'rgba(255,255,255,0.02)'
                }}
              >
                <span className="condition-emoji">{c.emoji}</span>
                <span className="condition-label">{c.label}</span>
                <span className="condition-desc">{c.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Options */}
        <details className="advanced-options">
          <summary>
            <FaTools /> Advanced Options
          </summary>
          <div className="advanced-fields">
            <div className="form-row">
              <div className="form-group">
                <label>Engine Size (L)</label>
                <input
                  type="number"
                  value={engineSize}
                  onChange={(e) => setEngineSize(e.target.value)}
                  step="0.1"
                  className="estimator-input"
                  placeholder="e.g., 2.0"
                />
              </div>
              <div className="form-group">
                <label>Fuel Type</label>
                <select 
                  value={fuelType} 
                  onChange={(e) => setFuelType(e.target.value)}
                  className="estimator-select"
                >
                  <option value="">Select Fuel Type</option>
                  {fuelTypes.map((fuel) => (
                    <option key={fuel} value={fuel}>{fuel}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Transmission</label>
                <select 
                  value={transmission} 
                  onChange={(e) => setTransmission(e.target.value)}
                  className="estimator-select"
                >
                  <option value="">Select Transmission</option>
                  {transmissionTypes.map((trans) => (
                    <option key={trans} value={trans}>{trans}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Number of Owners</label>
                <select 
                  value={ownerCount} 
                  onChange={(e) => setOwnerCount(parseInt(e.target.value))}
                  className="estimator-select"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={isAccidentFree}
                  onChange={(e) => setIsAccidentFree(e.target.checked)}
                />
                <FaShieldAlt /> Accident Free
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={insuranceValid}
                  onChange={(e) => setInsuranceValid(e.target.checked)}
                />
                <FaCheckCircle /> Insurance Valid
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={serviceHistory}
                  onChange={(e) => setServiceHistory(e.target.checked)}
                />
                <FaTools /> Service History Available
              </label>
            </div>
          </div>
        </details>

        {/* Estimate Button */}
        <button 
          className="estimate-btn"
          onClick={handleEstimate}
          disabled={loading || !selectedMake || !selectedModel}
          style={{ 
            background: `linear-gradient(135deg, ${typeColor}, ${typeColor}cc)`,
            opacity: (!selectedMake || !selectedModel) ? 0.5 : 1
          }}
        >
          {loading ? (
            <span className="loader"></span>
          ) : (
            <>
              <FaChartLine /> Get Estimated Price
            </>
          )}
        </button>
      </div>

      {/* Results */}
      <AnimatePresence>
        {error && (
          <motion.div 
            className="estimator-error"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <FaInfoCircle /> {error}
          </motion.div>
        )}

        {estimatedPrice && (
          <motion.div 
            className="estimator-results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="result-price-section">
              <div className="estimated-price">
                <span className="price-label">Estimated Price</span>
                <div className="price-value" style={{ color: typeColor }}>
                  <FaRupeeSign className="rupee-icon" />
                  {estimatedPrice.toLocaleString('en-IN')}
                </div>
                {confidence && (
                  <span className="confidence-badge" style={{ color: typeColor }}>
                    {confidence}% confidence
                  </span>
                )}
              </div>

              <div className="price-range">
                <span>Price Range</span>
                <div className="range-values">
                  <span className="range-min">₹{priceRange?.min.toLocaleString('en-IN')}</span>
                  <div className="range-bar">
                    <div className="range-fill" style={{ 
                      background: typeColor,
                      width: '100%'
                    }} />
                  </div>
                  <span className="range-max">₹{priceRange?.max.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button 
                className="detail-toggle"
                onClick={() => setShowDetails(!showDetails)}
              >
                {showDetails ? 'Hide' : 'View'} Price Breakdown
              </button>
            </div>

            <AnimatePresence>
              {showDetails && (
                <motion.div 
                  className="price-breakdown"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <h4>Price Breakdown</h4>
                  {breakdown && (
                    <div className="breakdown-items">
                      <div className="breakdown-item">
                        <span className="breakdown-label">Base Price</span>
                        <span className="breakdown-value">₹{breakdown.basePrice.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="breakdown-item negative">
                        <span className="breakdown-label">Mileage Depreciation</span>
                        <span className="breakdown-value">-₹{breakdown.mileageDepreciation?.toLocaleString('en-IN') || '0'}</span>
                      </div>
                      {breakdown.conditionBonus > 0 ? (
                        <div className="breakdown-item positive">
                          <span className="breakdown-label">Condition Bonus</span>
                          <span className="breakdown-value">+₹{breakdown.conditionBonus.toLocaleString('en-IN')}</span>
                        </div>
                      ) : breakdown.conditionBonus < 0 ? (
                        <div className="breakdown-item negative">
                          <span className="breakdown-label">Condition Deduction</span>
                          <span className="breakdown-value">-₹{Math.abs(breakdown.conditionBonus).toLocaleString('en-IN')}</span>
                        </div>
                      ) : null}
                      {breakdown.brandBonus > 0 && (
                        <div className="breakdown-item positive">
                          <span className="breakdown-label">Brand Value</span>
                          <span className="breakdown-value">+₹{breakdown.brandBonus.toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      {breakdown.modelBonus > 0 && (
                        <div className="breakdown-item positive">
                          <span className="breakdown-label">Model Popularity</span>
                          <span className="breakdown-value">+₹{breakdown.modelBonus.toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      <div className="breakdown-item total" style={{ color: typeColor }}>
                        <span className="breakdown-label">Final Estimated Price</span>
                        <span className="breakdown-value">₹{estimatedPrice.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  )}

                  {marketComparison && (
                    <div className="market-comparison">
                      <h4>Market Insights</h4>
                      <p>{marketComparison.description}</p>
                      <div className="comparison-stats">
                        <div className="comparison-stat">
                          <span className="stat-label">Average Price</span>
                          <span className="stat-value">₹{marketComparison.averagePrice?.toLocaleString('en-IN') || 'N/A'}</span>
                        </div>
                        <div className="comparison-stat">
                          <span className="stat-label">Demand</span>
                          <span className="stat-value">{marketComparison.demand}</span>
                        </div>
                        <div className="comparison-stat">
                          <span className="stat-label">Similar Listings</span>
                          <span className="stat-value">{marketComparison.similarCount || 0}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="result-actions">
              <button 
                className="use-price-btn"
                onClick={() => onPriceSelect && onPriceSelect(estimatedPrice)}
                style={{ 
                  background: `linear-gradient(135deg, ${typeColor}, ${typeColor}cc)`,
                  color: '#ffffff'
                }}
              >
                <FaCheckCircle /> Use This Price
              </button>
              <button 
                className="recalculate-btn"
                onClick={resetEstimator}
              >
                <FaChartLine /> Recalculate
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PriceEstimator;
