const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Vehicle = require('./models/Vehicle');

dotenv.config();

const vehicles = [
  // Toyota Camry
  {
    title: "Toyota Camry 2020 - Luxury Sedan",
    type: "car",
    price: 850000,
    year: 2020,
    mileage: 25000,
    location: "Mumbai, Maharashtra",
    description: "Well-maintained Toyota Camry 2020 model. Single owner, complete service history available. Premium leather seats, sunroof, and all safety features.",
    images: [
      "https://images.drivespark.com/img/2020/05/toyota-camry-hybrid-front-style-1589349382.jpg",
      "https://images.drivespark.com/img/2020/05/toyota-camry-hybrid-front-style-1589349382.jpg"
    ],
    status: "approved"
  },
  // Honda City
  {
    title: "Honda City 2021 - Premium Sedan",
    type: "car",
    price: 750000,
    year: 2021,
    mileage: 15000,
    location: "Delhi, NCR",
    description: "Honda City 2021 in pristine condition. Features include touchscreen infotainment, reverse camera, and climate control.",
    images: [
      "https://images10.gaadi.com/usedcar_image/4695497/original/processed_95fa8c17-6911-465c-8a37-38c588917850.jpg"
    ],
    status: "approved"
  },
  // Hyundai Creta
  {
    title: "Hyundai Creta 2022 - SUV",
    type: "car",
    price: 950000,
    year: 2022,
    mileage: 10000,
    location: "Bangalore, Karnataka",
    description: "Hyundai Creta 2022 SUV with premium features. Automatic transmission, sunroof, leather seats, and advanced safety features.",
    images: [
      "https://carfinderassets.s3.ap-south-1.amazonaws.com/carFinder/cars/1764944572816-IMG_9702.webp"
    ],
    status: "approved"
  },
  // Maruti Suzuki Swift
  {
    title: "Maruti Suzuki Swift 2023 - Sporty Hatchback",
    type: "car",
    price: 550000,
    year: 2023,
    mileage: 5000,
    location: "Pune, Maharashtra",
    description: "Brand new Maruti Suzuki Swift 2023. Sporty design with excellent fuel economy. Features include touchscreen, alloy wheels, and keyless entry.",
    images: [
      "https://imgd.aeplcdn.com/640X480/image/used/8uzdt6i7t0vk.jpg?fit=true&qp=80"
    ],
    status: "approved"
  },
  // BMW 3 Series
  {
    title: "BMW 3 Series 2021 - Luxury Sedan",
    type: "car",
    price: 3500000,
    year: 2021,
    mileage: 18000,
    location: "Mumbai, Maharashtra",
    description: "Premium BMW 3 Series 2021 in excellent condition. Features include panoramic sunroof, premium sound system, leather upholstery.",
    images: [
      "https://cdni.autocarindia.com/ExtraImages/20210203113115_3%20series%20india.jpg"
    ],
    status: "approved"
  },
  {
    title: "Tata Nexon 2022 - Compact SUV",
    type: "car",
    price: 850000,
    year: 2022,
    mileage: 22000,
    location: "Hyderabad, Telangana",
    description: "Tata Nexon petrol compact SUV with a spacious cabin, touchscreen infotainment, and a well-documented service history.",
    images: ["https://img.autocarpro.in/autocarpro/d62256a2-62a1-44ae-bf93-6028a170318c.jpg"],
    status: "approved"
  },
  {
    title: "Maruti Suzuki Baleno 2021 - Premium Hatchback",
    type: "car",
    price: 620000,
    year: 2021,
    mileage: 28000,
    location: "Kochi, Kerala",
    description: "Fuel-efficient Baleno hatchback in good condition with air conditioning, power windows, and regular maintenance.",
    images: ["https://cdni.autocarindia.com/Utils/ImageResizer.ashx?n=https%3A%2F%2Fcdni.autocarindia.com%2FGalleries%2F20220225112853_New+Baleno.jpg"],
    status: "approved"
  },
  {
    title: "Mahindra XUV700 2022 - 7-Seater SUV",
    type: "car",
    price: 1850000,
    year: 2022,
    mileage: 30000,
    location: "Chandigarh, Punjab",
    description: "Mahindra XUV700 family SUV with three rows, connected features, and a complete service record.",
    images: ["https://stimg.cardekho.com/images/cms/carnewsimages/editorimages/6819f3d7a747c.jpg"],
    status: "approved"
  },
  {
    title: "Kia Seltos 2021 - Mid-size SUV",
    type: "car",
    price: 1120000,
    year: 2021,
    mileage: 26000,
    location: "Lucknow, Uttar Pradesh",
    description: "Kia Seltos petrol SUV with rear camera, touchscreen system, and comfortable interiors. Single-owner vehicle.",
    images: ["https://cdni.autocarindia.com/ExtraImages/20200402110301_Kia-Seltos-front-cornering.jpg"],
    status: "approved"
  },
  {
    title: "Hyundai i20 2023 - Premium Hatchback",
    type: "car",
    price: 780000,
    year: 2023,
    mileage: 12000,
    location: "Indore, Madhya Pradesh",
    description: "Low-mileage Hyundai i20 hatchback with modern infotainment, alloy wheels, and valid insurance.",
    images: ["https://images.financialexpressdigital.com/2023/09/Hyundai-i20-feature.jpg?quality=100&w=1024"],
    status: "approved"
  },
  // Royal Enfield Classic 350
  {
    title: "Royal Enfield Classic 350 2022",
    type: "bike",
    price: 180000,
    year: 2022,
    mileage: 8000,
    location: "Jaipur, Rajasthan",
    description: "Royal Enfield Classic 350 2022 in excellent condition. Well-maintained with regular service. Perfect for long rides and city commuting.",
    images: [
      "https://images5.1000ps.net/images_bikekat/2022/15-Royal_Enfield/10809-Classic_350/015-637667944856979299-royal-enfield-classic-350.jpg?format=webp&height=828&quality=80"
    ],
    status: "approved"
  },
  // Yamaha R15
  {
    title: "Yamaha R15 V4 2023 - Sport Bike",
    type: "bike",
    price: 200000,
    year: 2023,
    mileage: 3000,
    location: "Mumbai, Maharashtra",
    description: "Yamaha R15 V4 2023 in brand new condition. Sporty design with advanced features. Only 3,000 km driven.",
    images: [
      "https://media.zigcdn.com/media/content/2023/Apr/642fb1a75dadf_720x540.jpg"
    ],
    status: "approved"
  },
  // Bajaj Pulsar
  {
    title: "Bajaj Pulsar NS200 2022",
    type: "bike",
    price: 140000,
    year: 2022,
    mileage: 12000,
    location: "Delhi, NCR",
    description: "Bajaj Pulsar NS200 2022 with sporty design and powerful performance. Well-maintained with regular service.",
    images: [
      "https://cdni.autocarindia.com/Galleries/20131210041225_Bajaj-Pulsar-200-NS-Blue.jpg"
    ],
    status: "approved"
  },
  // Honda Activa
  {
    title: "Honda Activa 6G 2023",
    type: "bike",
    price: 85000,
    year: 2023,
    mileage: 2000,
    location: "Bangalore, Karnataka",
    description: "Honda Activa 6G 2023 scooter in excellent condition. Very low mileage. Perfect for city commuting.",
    images: [
      "https://imgd.aeplcdn.com/1280x720/n/cw/ec/135281/honda-activa-6g-right-front-three-quarter0.jpeg?isig=0&q=75"
    ],
    status: "approved"
  },
  {
    title: "TVS Apache RTR 160 4V 2022",
    type: "bike",
    price: 115000,
    year: 2022,
    mileage: 11000,
    location: "Kolkata, West Bengal",
    description: "TVS Apache RTR 160 4V commuter motorcycle, regularly serviced and suitable for everyday city rides.",
    images: ["https://imgd.aeplcdn.com/1280x720/n/cw/ec/97549/apache-rtr-160-4v-right-front-three-quarter-2.jpeg?isig=0"],
    status: "approved"
  },
  {
    title: "Hero Splendor Plus 2021",
    type: "bike",
    price: 62000,
    year: 2021,
    mileage: 19000,
    location: "Patna, Bihar",
    description: "Reliable Hero Splendor Plus with economical fuel use, valid papers, and regular servicing.",
    images: ["https://wkwhbxsnyfepciss.public.blob.vercel-storage.com/motorcycles/95739_hero_2021_splendor-pluss-black-and-accent-edition.webp"],
    status: "approved"
  },
  {
    title: "Suzuki Access 125 2023",
    type: "bike",
    price: 82000,
    year: 2023,
    mileage: 6000,
    location: "Surat, Gujarat",
    description: "Suzuki Access 125 scooter in excellent condition with low mileage, storage space, and service records.",
    images: ["https://cdn.motor1.com/images/mgl/wl2NxL/s1/2023-suzuki-access-125.jpg"],
    status: "approved"
  },
  {
    title: "KTM Duke 200 2022",
    type: "bike",
    price: 175000,
    year: 2022,
    mileage: 9000,
    location: "Gurugram, Haryana",
    description: "KTM Duke 200 street motorcycle, carefully maintained with recent service and clear ownership documents.",
    images: ["https://im.rediff.com/getahead/2016/jun/01bike1.jpg?h=900&w=670"],
    status: "approved"
  },
  {
    title: "Ather 450X 2023 - Electric Scooter",
    type: "bike",
    price: 105000,
    year: 2023,
    mileage: 5000,
    location: "Ahmedabad, Gujarat",
    description: "Ather 450X electric scooter with low usage, charging cable, and connected dashboard features.",
    images: ["https://cdni.autocarindia.com/ExtraImages/20220719040657_Ather.jpg"],
    status: "approved"
  },
  {
    title: "Honda SP 125 2022 - Commuter Motorcycle",
    type: "bike",
    price: 92000,
    year: 2022,
    mileage: 10000,
    location: "Bhubaneswar, Odisha",
    description: "Honda SP 125 commuter motorcycle in good condition with regular servicing and valid registration papers.",
    images: ["https://imgd.aeplcdn.com/640X480/n/bw/used/s781385/781385_1771480319356.jpg?q=80"],
    status: "approved"
  },
  // Tata Ace
  {
    title: "Tata Ace 2021 - Mini Truck",
    type: "truck",
    price: 400000,
    year: 2021,
    mileage: 25000,
    location: "Mumbai, Maharashtra",
    description: "Tata Ace 2021 mini truck in good condition. Ideal for small business and last-mile delivery.",
    images: [
      "https://cmv360.s3.ap-southeast-1.amazonaws.com/Tata_Ace_Diesel_308c47bc61.webp"
    ],
    status: "approved"
  },
  // Ashok Leyland Dost
  {
    title: "Ashok Leyland Dost 2022 - Pickup Truck",
    type: "truck",
    price: 550000,
    year: 2022,
    mileage: 18000,
    location: "Chennai, Tamil Nadu",
    description: "Ashok Leyland Dost 2022 pickup truck in excellent condition. Used for light commercial purposes.",
    images: [
      "https://media.zigcdn.com/media/content/2012/Jun/ashok-leyland-dost-first-drive-t.jpg?tr=w-1200"
    ],
    status: "approved"
  },
  // Mahindra Blazo
  {
    title: "Mahindra Blazo 2021 - Heavy Duty Truck",
    type: "truck",
    price: 1800000,
    year: 2021,
    mileage: 45000,
    location: "Ahmedabad, Gujarat",
    description: "Mahindra Blazo 2021 heavy-duty truck with powerful engine. Suitable for long-haul transportation.",
    images: [
      "https://img.autocarpro.in/autocarpro/IMG/723/66723/web-blazo-truck-image.jpg"
    ],
    status: "approved"
  }
  ,{
    title: "Tata 407 2020 - Light Commercial Truck",
    type: "truck",
    price: 850000,
    year: 2020,
    mileage: 62000,
    location: "Nagpur, Maharashtra",
    description: "Tata 407 light commercial truck with a practical load body, maintained for local goods transport.",
    images: ["https://assets.tractorjunction.com/truck-junction/assets/images/desciption-images/tata-407-gold-sfc-29-wb-1-1-1733114534.webp"],
    status: "approved"
  },
  {
    title: "Mahindra Bolero Pik-Up 2022",
    type: "truck",
    price: 780000,
    year: 2022,
    mileage: 31000,
    location: "Jaipur, Rajasthan",
    description: "Mahindra Bolero Pik-Up suitable for business and farm use, with a strong cargo deck and service history.",
    images: ["https://cmv360.s3.ap-southeast-1.amazonaws.com/Mahindra_Bolero_Pik_up_Extralong_5a7894f731.jpg"],
    status: "approved"
  },
  {
    title: "Eicher Pro 2049 2021 - Cargo Truck",
    type: "truck",
    price: 1250000,
    year: 2021,
    mileage: 48000,
    location: "Bhopal, Madhya Pradesh",
    description: "Eicher Pro 2049 commercial truck in good working condition, used for regional cargo delivery.",
    images: ["https://cms.eichertrucksandbuses.com/uploads/truck/exterior/8d4854f0e37197214e9ea9dbdeba1502.jpg"],
    status: "approved"
  },
  {
    title: "BharatBenz 1217R 2020 - Medium Duty Truck",
    type: "truck",
    price: 2100000,
    year: 2020,
    mileage: 78000,
    location: "Ludhiana, Punjab",
    description: "BharatBenz 1217R medium-duty truck with a maintained engine and records for commercial operation.",
    images: ["https://images.91trucks.com/trucks/models/46/944/bharat-benz-1217r-205280394.jpg"],
    status: "approved"
  },
  {
    title: "Tata Prima 2528.K 2019 - Heavy Truck",
    type: "truck",
    price: 3200000,
    year: 2019,
    mileage: 115000,
    location: "Vijayawada, Andhra Pradesh",
    description: "Tata Prima heavy-duty truck configured for long-distance goods transport and maintained by a fleet operator.",
    images: ["https://static.wixstatic.com/media/e19323_1f2a8df2c8c2456eb7e3754c5a247007~mv2.png/v1/fill/w_1113%2Ch_629%2Cal_c%2Cq_90%2Cenc_avif%2Cquality_auto/e19323_1f2a8df2c8c2456eb7e3754c5a247007~mv2.png"],
    status: "approved"
  },
  {
    title: "Ashok Leyland Partner 6 Tyre 2022",
    type: "truck",
    price: 1450000,
    year: 2022,
    mileage: 36000,
    location: "Coimbatore, Tamil Nadu",
    description: "Ashok Leyland Partner cargo truck with six-tyre configuration, clean cabin, and regular maintenance.",
    images: ["https://www.godigit.com/content/dam/godigit/directportal/en/ashok-leyland-partner-6-tyre-brand.jpg"],
    status: "approved"
  },
  {
    title: "Tata Intra V30 2023 - Mini Truck",
    type: "truck",
    price: 720000,
    year: 2023,
    mileage: 14000,
    location: "Mysuru, Karnataka",
    description: "Tata Intra V30 mini truck with low mileage, ideal for city deliveries and small business use.",
    images: ["https://smalltrucks.tatamotors.com/assets/smalltrucks/files/2025-01/_Z9A5083-min.jpg?VersionId=lJ5XIjdlTenU0x0kDpCqRd0mxD0Mk_FA"],
    status: "approved"
  }
];

const seedVehicles = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get a user to assign as owner
    const User = require('./models/User');
    const user = await User.findOne();
    
    if (!user) {
      console.log('❌ No user found. Please create a user first.');
      console.log('📝 Register at: http://localhost:5173/signup');
      process.exit(1);
    }

    console.log(`👤 Using user: ${user.name} (${user.email})`);

    // Assign user to all vehicles
    const vehiclesWithUser = vehicles.map(v => ({
      ...v,
      userId: user._id
    }));

    // Upsert the sample listings so rerunning this script does not create duplicates.
    const result = await Vehicle.bulkWrite(vehiclesWithUser.map(vehicle => ({
      updateOne: {
        filter: { title: vehicle.title, type: vehicle.type },
        update: { $set: vehicle },
        upsert: true
      }
    })));
    const total = await Vehicle.countDocuments({ status: 'approved' });
    console.log(`✅ Sample listings synced (${result.upsertedCount} added, ${result.modifiedCount} updated).`);
    console.log(`📊 Total approved listings: ${total}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding vehicles:', error);
    process.exit(1);
  }
};

seedVehicles();
