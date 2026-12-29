import type { Location } from './types';

export const GLOBAL_CITIES: Location[] = [
  // India
  { id: 'varanasi', name: 'Varanasi', region: 'Uttar Pradesh', country: 'India', lat: 25.3176, lon: 82.9739, elevation: 80, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Kashi Panchang', isIndia: true },
  { id: 'delhi', name: 'New Delhi', region: 'Delhi NCR', country: 'India', lat: 28.6139, lon: 77.209, elevation: 216, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'mumbai', name: 'Mumbai', region: 'Maharashtra', country: 'India', lat: 19.076, lon: 72.8777, elevation: 14, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'bengaluru', name: 'Bengaluru', region: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946, elevation: 920, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Kannada Panchanga', isIndia: true },
  { id: 'chennai', name: 'Chennai', region: 'Tamil Nadu', country: 'India', lat: 13.0827, lon: 80.2707, elevation: 6, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Tamil Panchangam', isIndia: true },
  { id: 'hyderabad', name: 'Hyderabad', region: 'Telangana', country: 'India', lat: 17.385, lon: 78.4867, elevation: 505, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Telugu Panchangam', isIndia: true },
  { id: 'kolkata', name: 'Kolkata', region: 'West Bengal', country: 'India', lat: 22.5726, lon: 88.3639, elevation: 9, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Bengali Panjika', isIndia: true },
  { id: 'pune', name: 'Pune', region: 'Maharashtra', country: 'India', lat: 18.5204, lon: 73.8567, elevation: 560, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'ahmedabad', name: 'Ahmedabad', region: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714, elevation: 53, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Gujarati Panchang', isIndia: true },
  { id: 'jaipur', name: 'Jaipur', region: 'Rajasthan', country: 'India', lat: 26.9124, lon: 75.7873, elevation: 431, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Rajasthani Panchang', isIndia: true },
  { id: 'ujjain', name: 'Ujjain', region: 'Madhya Pradesh', country: 'India', lat: 23.1765, lon: 75.7885, elevation: 494, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Vikram Samvat', isIndia: true },
  { id: 'ayodhya', name: 'Ayodhya', region: 'Uttar Pradesh', country: 'India', lat: 26.7922, lon: 82.1998, elevation: 93, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'prayagraj', name: 'Prayagraj', region: 'Uttar Pradesh', country: 'India', lat: 25.4358, lon: 81.8463, elevation: 98, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'tirupati', name: 'Tirupati', region: 'Andhra Pradesh', country: 'India', lat: 13.6288, lon: 79.4192, elevation: 161, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Telugu Panchangam', isIndia: true },
  { id: 'kochi', name: 'Kochi', region: 'Kerala', country: 'India', lat: 9.9312, lon: 76.2673, elevation: 3, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Malayalam Panchangam', isIndia: true },
  { id: 'bhubaneswar', name: 'Bhubaneswar', region: 'Odisha', country: 'India', lat: 20.2961, lon: 85.8245, elevation: 45, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Odia Panji', isIndia: true },
  { id: 'patna', name: 'Patna', region: 'Bihar', country: 'India', lat: 25.5941, lon: 85.1376, elevation: 53, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'lucknow', name: 'Lucknow', region: 'Uttar Pradesh', country: 'India', lat: 26.8467, lon: 80.9462, elevation: 123, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'guwahati', name: 'Guwahati', region: 'Assam', country: 'India', lat: 26.1445, lon: 91.7362, elevation: 55, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Assamese Panjika', isIndia: true },
  { id: 'chandigarh', name: 'Chandigarh', region: 'Punjab/Haryana', country: 'India', lat: 30.7333, lon: 76.7794, elevation: 321, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },

  // North America
  { id: 'new-york', name: 'New York', region: 'New York', country: 'USA', lat: 40.7128, lon: -74.006, elevation: 10, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'san-francisco', name: 'San Francisco', region: 'California', country: 'USA', lat: 37.7749, lon: -122.4194, elevation: 16, ianaTimezone: 'America/Los_Angeles', defaultCalendarSystem: 'purnimanta', regionalLabel: 'PST/PDT', isIndia: false },
  { id: 'chicago', name: 'Chicago', region: 'Illinois', country: 'USA', lat: 41.8781, lon: -87.6298, elevation: 181, ianaTimezone: 'America/Chicago', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CST/CDT', isIndia: false },
  { id: 'dallas', name: 'Dallas', region: 'Texas', country: 'USA', lat: 32.7767, lon: -96.797, elevation: 131, ianaTimezone: 'America/Chicago', defaultCalendarSystem: 'amanta', regionalLabel: 'CST/CDT', isIndia: false },
  { id: 'seattle', name: 'Seattle', region: 'Washington', country: 'USA', lat: 47.6062, lon: -122.3321, elevation: 56, ianaTimezone: 'America/Los_Angeles', defaultCalendarSystem: 'purnimanta', regionalLabel: 'PST/PDT', isIndia: false },
  { id: 'austin', name: 'Austin', region: 'Texas', country: 'USA', lat: 30.2672, lon: -97.7431, elevation: 149, ianaTimezone: 'America/Chicago', defaultCalendarSystem: 'amanta', regionalLabel: 'CST/CDT', isIndia: false },
  { id: 'atlanta', name: 'Atlanta', region: 'Georgia', country: 'USA', lat: 33.749, lon: -84.388, elevation: 320, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'amanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'toronto', name: 'Toronto', region: 'Ontario', country: 'Canada', lat: 43.6532, lon: -79.3832, elevation: 76, ianaTimezone: 'America/Toronto', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'vancouver', name: 'Vancouver', region: 'British Columbia', country: 'Canada', lat: 49.2827, lon: -123.1207, elevation: 2, ianaTimezone: 'America/Vancouver', defaultCalendarSystem: 'purnimanta', regionalLabel: 'PST/PDT', isIndia: false },

  // Europe, Middle East, Asia-Pacific, Africa
  { id: 'london', name: 'London', region: 'England', country: 'UK', lat: 51.5074, lon: -0.1278, elevation: 11, ianaTimezone: 'Europe/London', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GMT/BST', isIndia: false },
  { id: 'birmingham', name: 'Birmingham', region: 'England', country: 'UK', lat: 52.4862, lon: -1.8904, elevation: 140, ianaTimezone: 'Europe/London', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GMT/BST', isIndia: false },
  { id: 'frankfurt', name: 'Frankfurt', region: 'Hesse', country: 'Germany', lat: 50.1109, lon: 8.6821, elevation: 112, ianaTimezone: 'Europe/Berlin', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CET/CEST', isIndia: false },
  { id: 'amsterdam', name: 'Amsterdam', region: 'North Holland', country: 'Netherlands', lat: 52.3676, lon: 4.9041, elevation: 2, ianaTimezone: 'Europe/Amsterdam', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CET/CEST', isIndia: false },
  { id: 'dubai', name: 'Dubai', region: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, elevation: 5, ianaTimezone: 'Asia/Dubai', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GST', isIndia: false },
  { id: 'abu-dhabi', name: 'Abu Dhabi', region: 'Abu Dhabi', country: 'UAE', lat: 24.4539, lon: 54.3773, elevation: 27, ianaTimezone: 'Asia/Dubai', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GST', isIndia: false },
  { id: 'singapore', name: 'Singapore', region: 'Central', country: 'Singapore', lat: 1.3521, lon: 103.8198, elevation: 15, ianaTimezone: 'Asia/Singapore', defaultCalendarSystem: 'amanta', regionalLabel: 'SGT', isIndia: false },
  { id: 'kuala-lumpur', name: 'Kuala Lumpur', region: 'Federal Territory', country: 'Malaysia', lat: 3.139, lon: 101.6869, elevation: 56, ianaTimezone: 'Asia/Kuala_Lumpur', defaultCalendarSystem: 'amanta', regionalLabel: 'MYT', isIndia: false },
  { id: 'tokyo', name: 'Tokyo', region: 'Kanto', country: 'Japan', lat: 35.6762, lon: 139.6503, elevation: 40, ianaTimezone: 'Asia/Tokyo', defaultCalendarSystem: 'purnimanta', regionalLabel: 'JST', isIndia: false },
  { id: 'sydney', name: 'Sydney', region: 'NSW', country: 'Australia', lat: -33.8688, lon: 151.2093, elevation: 19, ianaTimezone: 'Australia/Sydney', defaultCalendarSystem: 'amanta', regionalLabel: 'AEST/AEDT', isIndia: false },
  { id: 'melbourne', name: 'Melbourne', region: 'Victoria', country: 'Australia', lat: -37.8136, lon: 144.9631, elevation: 31, ianaTimezone: 'Australia/Melbourne', defaultCalendarSystem: 'amanta', regionalLabel: 'AEST/AEDT', isIndia: false },
  { id: 'auckland', name: 'Auckland', region: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, elevation: 26, ianaTimezone: 'Pacific/Auckland', defaultCalendarSystem: 'purnimanta', regionalLabel: 'NZST/NZDT', isIndia: false },
  { id: 'nairobi', name: 'Nairobi', region: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219, elevation: 1795, ianaTimezone: 'Africa/Nairobi', defaultCalendarSystem: 'amanta', regionalLabel: 'EAT', isIndia: false },
  // More Indian metros, state capitals & pilgrimage towns
  { id: 'indore', name: 'Indore', region: 'Madhya Pradesh', country: 'India', lat: 22.7196, lon: 75.8577, elevation: 553, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Malwa Panchang', isIndia: true },
  { id: 'bhopal', name: 'Bhopal', region: 'Madhya Pradesh', country: 'India', lat: 23.2599, lon: 77.4126, elevation: 527, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'gwalior', name: 'Gwalior', region: 'Madhya Pradesh', country: 'India', lat: 26.2183, lon: 78.1828, elevation: 197, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'jabalpur', name: 'Jabalpur', region: 'Madhya Pradesh', country: 'India', lat: 23.1815, lon: 79.9864, elevation: 411, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'surat', name: 'Surat', region: 'Gujarat', country: 'India', lat: 21.1702, lon: 72.8311, elevation: 13, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Gujarati Panchang', isIndia: true },
  { id: 'vadodara', name: 'Vadodara', region: 'Gujarat', country: 'India', lat: 22.3072, lon: 73.1812, elevation: 39, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Gujarati Panchang', isIndia: true },
  { id: 'rajkot', name: 'Rajkot', region: 'Gujarat', country: 'India', lat: 22.3039, lon: 70.8022, elevation: 128, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Gujarati Panchang', isIndia: true },
  { id: 'dwarka', name: 'Dwarka', region: 'Gujarat', country: 'India', lat: 22.2442, lon: 68.9685, elevation: 12, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Gujarati Panchang', isIndia: true },
  { id: 'nagpur', name: 'Nagpur', region: 'Maharashtra', country: 'India', lat: 21.1458, lon: 79.0882, elevation: 310, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'nashik', name: 'Nashik', region: 'Maharashtra', country: 'India', lat: 19.9975, lon: 73.7898, elevation: 584, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'thane', name: 'Thane', region: 'Maharashtra', country: 'India', lat: 19.2183, lon: 72.9781, elevation: 9, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'shirdi', name: 'Shirdi', region: 'Maharashtra', country: 'India', lat: 19.7669, lon: 74.4762, elevation: 504, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'kolhapur', name: 'Kolhapur', region: 'Maharashtra', country: 'India', lat: 16.705, lon: 74.2433, elevation: 569, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'aurangabad', name: 'Chh. Sambhajinagar', region: 'Maharashtra', country: 'India', lat: 19.8762, lon: 75.3433, elevation: 568, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Marathi Panchang', isIndia: true },
  { id: 'coimbatore', name: 'Coimbatore', region: 'Tamil Nadu', country: 'India', lat: 11.0168, lon: 76.9558, elevation: 411, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Tamil Panchangam', isIndia: true },
  { id: 'madurai', name: 'Madurai', region: 'Tamil Nadu', country: 'India', lat: 9.9252, lon: 78.1198, elevation: 101, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Tamil Panchangam', isIndia: true },
  { id: 'trichy', name: 'Tiruchirappalli', region: 'Tamil Nadu', country: 'India', lat: 10.7905, lon: 78.7047, elevation: 88, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Tamil Panchangam', isIndia: true },
  { id: 'salem', name: 'Salem', region: 'Tamil Nadu', country: 'India', lat: 11.6643, lon: 78.146, elevation: 278, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Tamil Panchangam', isIndia: true },
  { id: 'rameswaram', name: 'Rameswaram', region: 'Tamil Nadu', country: 'India', lat: 9.2876, lon: 79.3129, elevation: 10, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Tamil Panchangam', isIndia: true },
  { id: 'puducherry', name: 'Puducherry', region: 'Puducherry', country: 'India', lat: 11.9416, lon: 79.8083, elevation: 15, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Tamil Panchangam', isIndia: true },
  { id: 'visakhapatnam', name: 'Visakhapatnam', region: 'Andhra Pradesh', country: 'India', lat: 17.6868, lon: 83.2185, elevation: 45, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Telugu Panchangam', isIndia: true },
  { id: 'vijayawada', name: 'Vijayawada', region: 'Andhra Pradesh', country: 'India', lat: 16.5062, lon: 80.648, elevation: 23, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Telugu Panchangam', isIndia: true },
  { id: 'warangal', name: 'Warangal', region: 'Telangana', country: 'India', lat: 17.9689, lon: 79.5941, elevation: 302, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Telugu Panchangam', isIndia: true },
  { id: 'mysuru', name: 'Mysuru', region: 'Karnataka', country: 'India', lat: 12.2958, lon: 76.6394, elevation: 770, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Kannada Panchanga', isIndia: true },
  { id: 'mangaluru', name: 'Mangaluru', region: 'Karnataka', country: 'India', lat: 12.9141, lon: 74.856, elevation: 22, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Kannada Panchanga', isIndia: true },
  { id: 'hubballi', name: 'Hubballi', region: 'Karnataka', country: 'India', lat: 15.3647, lon: 75.124, elevation: 640, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Kannada Panchanga', isIndia: true },
  { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', region: 'Kerala', country: 'India', lat: 8.5241, lon: 76.9366, elevation: 10, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Malayalam Panchangam', isIndia: true },
  { id: 'kozhikode', name: 'Kozhikode', region: 'Kerala', country: 'India', lat: 11.2588, lon: 75.7804, elevation: 10, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Malayalam Panchangam', isIndia: true },
  { id: 'panaji', name: 'Panaji', region: 'Goa', country: 'India', lat: 15.4909, lon: 73.8278, elevation: 7, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'amanta', regionalLabel: 'Konkani / Marathi', isIndia: true },
  { id: 'ranchi', name: 'Ranchi', region: 'Jharkhand', country: 'India', lat: 23.3441, lon: 85.3096, elevation: 651, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'raipur', name: 'Raipur', region: 'Chhattisgarh', country: 'India', lat: 21.2514, lon: 81.6296, elevation: 298, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'dehradun', name: 'Dehradun', region: 'Uttarakhand', country: 'India', lat: 30.3165, lon: 78.0322, elevation: 640, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Uttarakhand Panchang', isIndia: true },
  { id: 'haridwar', name: 'Haridwar', region: 'Uttarakhand', country: 'India', lat: 29.9457, lon: 78.1642, elevation: 314, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'rishikesh', name: 'Rishikesh', region: 'Uttarakhand', country: 'India', lat: 30.0869, lon: 78.2676, elevation: 340, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'shimla', name: 'Shimla', region: 'Himachal Pradesh', country: 'India', lat: 31.1048, lon: 77.1734, elevation: 2205, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'jammu', name: 'Jammu', region: 'J&K', country: 'India', lat: 32.7266, lon: 74.857, elevation: 327, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'srinagar', name: 'Srinagar', region: 'J&K', country: 'India', lat: 34.0837, lon: 74.7973, elevation: 1585, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Kashmiri Panchang', isIndia: true },
  { id: 'amritsar', name: 'Amritsar', region: 'Punjab', country: 'India', lat: 31.634, lon: 74.8723, elevation: 234, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'ludhiana', name: 'Ludhiana', region: 'Punjab', country: 'India', lat: 30.901, lon: 75.8573, elevation: 244, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'kanpur', name: 'Kanpur', region: 'Uttar Pradesh', country: 'India', lat: 26.4499, lon: 80.3319, elevation: 126, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'agra', name: 'Agra', region: 'Uttar Pradesh', country: 'India', lat: 27.1767, lon: 78.0081, elevation: 171, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Braj Panchang', isIndia: true },
  { id: 'mathura', name: 'Mathura', region: 'Uttar Pradesh', country: 'India', lat: 27.4924, lon: 77.6737, elevation: 174, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Braj Panchang', isIndia: true },
  { id: 'meerut', name: 'Meerut', region: 'Uttar Pradesh', country: 'India', lat: 28.9845, lon: 77.7064, elevation: 224, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'noida', name: 'Noida', region: 'Uttar Pradesh', country: 'India', lat: 28.5355, lon: 77.391, elevation: 200, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'gurugram', name: 'Gurugram', region: 'Haryana', country: 'India', lat: 28.4595, lon: 77.0266, elevation: 217, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'jodhpur', name: 'Jodhpur', region: 'Rajasthan', country: 'India', lat: 26.2389, lon: 73.0243, elevation: 231, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Rajasthani Panchang', isIndia: true },
  { id: 'udaipur', name: 'Udaipur', region: 'Rajasthan', country: 'India', lat: 24.5854, lon: 73.7125, elevation: 598, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Rajasthani Panchang', isIndia: true },
  { id: 'kota', name: 'Kota', region: 'Rajasthan', country: 'India', lat: 25.2138, lon: 75.8648, elevation: 271, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Rajasthani Panchang', isIndia: true },
  { id: 'puri', name: 'Puri', region: 'Odisha', country: 'India', lat: 19.8135, lon: 85.8312, elevation: 6, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Odia Panji', isIndia: true },
  { id: 'cuttack', name: 'Cuttack', region: 'Odisha', country: 'India', lat: 20.4625, lon: 85.883, elevation: 36, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Odia Panji', isIndia: true },
  { id: 'gaya', name: 'Gaya', region: 'Bihar', country: 'India', lat: 24.7914, lon: 85.0002, elevation: 111, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'North Indian', isIndia: true },
  { id: 'siliguri', name: 'Siliguri', region: 'West Bengal', country: 'India', lat: 26.7271, lon: 88.3953, elevation: 122, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Bengali Panjika', isIndia: true },
  { id: 'shillong', name: 'Shillong', region: 'Meghalaya', country: 'India', lat: 25.5788, lon: 91.8933, elevation: 1496, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Northeast India', isIndia: true },
  { id: 'imphal', name: 'Imphal', region: 'Manipur', country: 'India', lat: 24.817, lon: 93.9368, elevation: 786, ianaTimezone: 'Asia/Kolkata', defaultCalendarSystem: 'purnimanta', regionalLabel: 'Northeast India', isIndia: true },

  // More North America NRI hubs
  { id: 'boston', name: 'Boston', region: 'Massachusetts', country: 'USA', lat: 42.3601, lon: -71.0589, elevation: 14, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'washington-dc', name: 'Washington DC', region: 'DC', country: 'USA', lat: 38.9072, lon: -77.0369, elevation: 12, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'philadelphia', name: 'Philadelphia', region: 'Pennsylvania', country: 'USA', lat: 39.9526, lon: -75.1652, elevation: 12, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'edison', name: 'Edison', region: 'New Jersey', country: 'USA', lat: 40.5187, lon: -74.4121, elevation: 30, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'jersey-city', name: 'Jersey City', region: 'New Jersey', country: 'USA', lat: 40.7178, lon: -74.0431, elevation: 10, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'houston', name: 'Houston', region: 'Texas', country: 'USA', lat: 29.7604, lon: -95.3698, elevation: 15, ianaTimezone: 'America/Chicago', defaultCalendarSystem: 'amanta', regionalLabel: 'CST/CDT', isIndia: false },
  { id: 'los-angeles', name: 'Los Angeles', region: 'California', country: 'USA', lat: 34.0522, lon: -118.2437, elevation: 89, ianaTimezone: 'America/Los_Angeles', defaultCalendarSystem: 'purnimanta', regionalLabel: 'PST/PDT', isIndia: false },
  { id: 'san-jose', name: 'San Jose', region: 'California', country: 'USA', lat: 37.3382, lon: -121.8863, elevation: 25, ianaTimezone: 'America/Los_Angeles', defaultCalendarSystem: 'amanta', regionalLabel: 'PST/PDT', isIndia: false },
  { id: 'phoenix', name: 'Phoenix', region: 'Arizona', country: 'USA', lat: 33.4484, lon: -112.074, elevation: 331, ianaTimezone: 'America/Phoenix', defaultCalendarSystem: 'purnimanta', regionalLabel: 'MST', isIndia: false },
  { id: 'detroit', name: 'Detroit', region: 'Michigan', country: 'USA', lat: 42.3314, lon: -83.0458, elevation: 183, ianaTimezone: 'America/Detroit', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'minneapolis', name: 'Minneapolis', region: 'Minnesota', country: 'USA', lat: 44.9778, lon: -93.265, elevation: 253, ianaTimezone: 'America/Chicago', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CST/CDT', isIndia: false },
  { id: 'raleigh', name: 'Raleigh', region: 'North Carolina', country: 'USA', lat: 35.7796, lon: -78.6382, elevation: 96, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'amanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'denver', name: 'Denver', region: 'Colorado', country: 'USA', lat: 39.7392, lon: -104.9903, elevation: 1609, ianaTimezone: 'America/Denver', defaultCalendarSystem: 'purnimanta', regionalLabel: 'MST/MDT', isIndia: false },
  { id: 'miami', name: 'Miami', region: 'Florida', country: 'USA', lat: 25.7617, lon: -80.1918, elevation: 2, ianaTimezone: 'America/New_York', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'montreal', name: 'Montreal', region: 'Quebec', country: 'Canada', lat: 45.5017, lon: -73.5673, elevation: 36, ianaTimezone: 'America/Toronto', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'calgary', name: 'Calgary', region: 'Alberta', country: 'Canada', lat: 51.0447, lon: -114.0719, elevation: 1045, ianaTimezone: 'America/Edmonton', defaultCalendarSystem: 'purnimanta', regionalLabel: 'MST/MDT', isIndia: false },
  { id: 'ottawa', name: 'Ottawa', region: 'Ontario', country: 'Canada', lat: 45.4215, lon: -75.6972, elevation: 70, ianaTimezone: 'America/Toronto', defaultCalendarSystem: 'purnimanta', regionalLabel: 'EST/EDT', isIndia: false },
  { id: 'edmonton', name: 'Edmonton', region: 'Alberta', country: 'Canada', lat: 53.5461, lon: -113.4938, elevation: 645, ianaTimezone: 'America/Edmonton', defaultCalendarSystem: 'purnimanta', regionalLabel: 'MST/MDT', isIndia: false },

  // More Europe, Middle East, Asia-Pacific, Africa & Oceania
  { id: 'manchester', name: 'Manchester', region: 'England', country: 'UK', lat: 53.4808, lon: -2.2426, elevation: 38, ianaTimezone: 'Europe/London', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GMT/BST', isIndia: false },
  { id: 'leicester', name: 'Leicester', region: 'England', country: 'UK', lat: 52.6369, lon: -1.1398, elevation: 67, ianaTimezone: 'Europe/London', defaultCalendarSystem: 'amanta', regionalLabel: 'GMT/BST', isIndia: false },
  { id: 'edinburgh', name: 'Edinburgh', region: 'Scotland', country: 'UK', lat: 55.9533, lon: -3.1883, elevation: 47, ianaTimezone: 'Europe/London', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GMT/BST', isIndia: false },
  { id: 'dublin', name: 'Dublin', region: 'Leinster', country: 'Ireland', lat: 53.3498, lon: -6.2603, elevation: 20, ianaTimezone: 'Europe/Dublin', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GMT/IST', isIndia: false },
  { id: 'paris', name: 'Paris', region: 'Ile-de-France', country: 'France', lat: 48.8566, lon: 2.3522, elevation: 35, ianaTimezone: 'Europe/Paris', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CET/CEST', isIndia: false },
  { id: 'munich', name: 'Munich', region: 'Bavaria', country: 'Germany', lat: 48.1351, lon: 11.582, elevation: 519, ianaTimezone: 'Europe/Berlin', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CET/CEST', isIndia: false },
  { id: 'zurich', name: 'Zurich', region: 'Zurich', country: 'Switzerland', lat: 47.3769, lon: 8.5417, elevation: 408, ianaTimezone: 'Europe/Zurich', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CET/CEST', isIndia: false },
  { id: 'stockholm', name: 'Stockholm', region: 'Stockholm', country: 'Sweden', lat: 59.3293, lon: 18.0686, elevation: 28, ianaTimezone: 'Europe/Stockholm', defaultCalendarSystem: 'purnimanta', regionalLabel: 'CET/CEST', isIndia: false },
  { id: 'riyadh', name: 'Riyadh', region: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, elevation: 612, ianaTimezone: 'Asia/Riyadh', defaultCalendarSystem: 'purnimanta', regionalLabel: 'AST', isIndia: false },
  { id: 'doha', name: 'Doha', region: 'Doha', country: 'Qatar', lat: 25.2854, lon: 51.531, elevation: 10, ianaTimezone: 'Asia/Qatar', defaultCalendarSystem: 'purnimanta', regionalLabel: 'AST', isIndia: false },
  { id: 'muscat', name: 'Muscat', region: 'Muscat', country: 'Oman', lat: 23.588, lon: 58.3829, elevation: 8, ianaTimezone: 'Asia/Muscat', defaultCalendarSystem: 'purnimanta', regionalLabel: 'GST', isIndia: false },
  { id: 'bahrain', name: 'Manama', region: 'Capital', country: 'Bahrain', lat: 26.2285, lon: 50.586, elevation: 5, ianaTimezone: 'Asia/Bahrain', defaultCalendarSystem: 'purnimanta', regionalLabel: 'AST', isIndia: false },
  { id: 'bangkok', name: 'Bangkok', region: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, elevation: 2, ianaTimezone: 'Asia/Bangkok', defaultCalendarSystem: 'purnimanta', regionalLabel: 'ICT', isIndia: false },
  { id: 'hong-kong', name: 'Hong Kong', region: 'Hong Kong', country: 'China', lat: 22.3193, lon: 114.1694, elevation: 32, ianaTimezone: 'Asia/Hong_Kong', defaultCalendarSystem: 'purnimanta', regionalLabel: 'HKT', isIndia: false },
  { id: 'jakarta', name: 'Jakarta', region: 'Java', country: 'Indonesia', lat: -6.2088, lon: 106.8456, elevation: 8, ianaTimezone: 'Asia/Jakarta', defaultCalendarSystem: 'amanta', regionalLabel: 'WIB', isIndia: false },
  { id: 'perth', name: 'Perth', region: 'WA', country: 'Australia', lat: -31.9505, lon: 115.8605, elevation: 31, ianaTimezone: 'Australia/Perth', defaultCalendarSystem: 'amanta', regionalLabel: 'AWST', isIndia: false },
  { id: 'brisbane', name: 'Brisbane', region: 'Queensland', country: 'Australia', lat: -27.4698, lon: 153.0251, elevation: 28, ianaTimezone: 'Australia/Brisbane', defaultCalendarSystem: 'amanta', regionalLabel: 'AEST', isIndia: false },
  { id: 'adelaide', name: 'Adelaide', region: 'SA', country: 'Australia', lat: -34.9285, lon: 138.6007, elevation: 48, ianaTimezone: 'Australia/Adelaide', defaultCalendarSystem: 'amanta', regionalLabel: 'ACST/ACDT', isIndia: false },
  { id: 'johannesburg', name: 'Johannesburg', region: 'Gauteng', country: 'South Africa', lat: -26.2041, lon: 28.0473, elevation: 1753, ianaTimezone: 'Africa/Johannesburg', defaultCalendarSystem: 'amanta', regionalLabel: 'SAST', isIndia: false },
  { id: 'cape-town', name: 'Cape Town', region: 'Western Cape', country: 'South Africa', lat: -33.9249, lon: 18.4241, elevation: 25, ianaTimezone: 'Africa/Johannesburg', defaultCalendarSystem: 'amanta', regionalLabel: 'SAST', isIndia: false },
  { id: 'mauritius', name: 'Port Louis', region: 'Port Louis', country: 'Mauritius', lat: -20.1609, lon: 57.5012, elevation: 13, ianaTimezone: 'Indian/Mauritius', defaultCalendarSystem: 'purnimanta', regionalLabel: 'MUT', isIndia: false },
  { id: 'suva', name: 'Suva', region: 'Central', country: 'Fiji', lat: -18.1416, lon: 178.4419, elevation: 10, ianaTimezone: 'Pacific/Fiji', defaultCalendarSystem: 'purnimanta', regionalLabel: 'FJT', isIndia: false },
];

export function getCityById(id: string): Location {
  return GLOBAL_CITIES.find((c) => c.id === id) ?? GLOBAL_CITIES[0];
}

export function findNearestCity(lat: number, lon: number): Location {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let best = GLOBAL_CITIES[0];
  let bestDist = Infinity;
  for (const city of GLOBAL_CITIES) {
    const dLat = toRad(city.lat - lat);
    const dLon = toRad(city.lon - lon);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat)) * Math.cos(toRad(city.lat)) * Math.sin(dLon / 2) ** 2;
    const dist = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
    if (dist < bestDist) {
      bestDist = dist;
      best = city;
    }
  }
  return best;
}

export interface NameMeta {
  name: string;
  sanskrit: string;
  deity: string;
  meaning: string;
}

export const TITHI_NAMES: NameMeta[] = [
  { name: 'Shukla Pratipada', sanskrit: 'शुक्ल प्रतिपदा', deity: 'Agni', meaning: 'New beginnings, planning, and lighting the lamp of intention.' },
  { name: 'Shukla Dwitiya', sanskrit: 'शुक्ल द्वितीया', deity: 'Brahma', meaning: 'Steady growth, auspicious for travel, art, and foundations.' },
  { name: 'Shukla Tritiya', sanskrit: 'शुक्ल तृतीया', deity: 'Gauri', meaning: 'Creative vitality; favors music, adornment, and harmony.' },
  { name: 'Shukla Chaturthi', sanskrit: 'शुक्ल चतुर्थी', deity: 'Ganesha', meaning: 'Rikta tithi; best for removing obstacles, prayer, and focus.' },
  { name: 'Shukla Panchami', sanskrit: 'शुक्ल पंचमी', deity: 'Nagas / Saraswati', meaning: 'Learning, healing, wisdom, and noble undertakings.' },
  { name: 'Shukla Shashthi', sanskrit: 'शुक्ल षष्ठी', deity: 'Kartikeya', meaning: 'Courage, triumph, craftsmanship, and celebrating milestones.' },
  { name: 'Shukla Saptami', sanskrit: 'शुक्ल सप्तमी', deity: 'Surya', meaning: 'Vitality, leadership, journeys, and solar prayers.' },
  { name: 'Shukla Ashtami', sanskrit: 'शुक्ल अष्टमी', deity: 'Durga / Rudra', meaning: 'Inner strength, protection, and disciplined effort.' },
  { name: 'Shukla Navami', sanskrit: 'शुक्ल नवमी', deity: 'Durga', meaning: 'Rikta tithi; suited to courage, resolution, and intense focus.' },
  { name: 'Shukla Dashami', sanskrit: 'शुक्ल दशमी', deity: 'Dharma / Yama', meaning: 'Righteous progress, leadership, and auspicious completions.' },
  { name: 'Shukla Ekadashi', sanskrit: 'शुक्ल एकादशी', deity: 'Vishnu', meaning: 'Sacred fasting day for mental clarity, devotion, and renewal.' },
  { name: 'Shukla Dwadashi', sanskrit: 'शुक्ल द्वादशी', deity: 'Vishnu', meaning: 'Charity, breaking Ekadashi fast (Parana), and generous deeds.' },
  { name: 'Shukla Trayodashi', sanskrit: 'शुक्ल त्रयोदशी', deity: 'Kamadeva / Shiva', meaning: 'Pradosh worship, goodwill, friendship, and joyful gatherings.' },
  { name: 'Shukla Chaturdashi', sanskrit: 'शुक्ल चतुर्दशी', deity: 'Shiva', meaning: 'Rikta tithi; spiritual contemplation before the full moon.' },
  { name: 'Purnima', sanskrit: 'पूर्णिमा', deity: 'Chandra', meaning: 'Full Moon culmination—gratitude, Satyanarayan puja, and peace.' },
  { name: 'Krishna Pratipada', sanskrit: 'कृष्ण प्रतिपदा', deity: 'Agni', meaning: 'Gentle transition, reflection, and consolidation.' },
  { name: 'Krishna Dwitiya', sanskrit: 'कृष्ण द्वितीया', deity: 'Brahma', meaning: 'Balanced energy for routine, study, and steady work.' },
  { name: 'Krishna Tritiya', sanskrit: 'कृष्ण तृतीया', deity: 'Gauri', meaning: 'Auspicious for craft, domestic care, and reconciliation.' },
  { name: 'Krishna Chaturthi', sanskrit: 'कृष्ण चतुर्थी', deity: 'Ganesha', meaning: 'Sankashti observance; honoring Ganesha at moonrise.' },
  { name: 'Krishna Panchami', sanskrit: 'कृष्ण पंचमी', deity: 'Nagas', meaning: 'Healing, medicine, learning, and constructive dialogue.' },
  { name: 'Krishna Shashthi', sanskrit: 'कृष्ण षष्ठी', deity: 'Kartikeya', meaning: 'Perseverance, physical vigor, and clearing backlog.' },
  { name: 'Krishna Saptami', sanskrit: 'कृष्ण सप्तमी', deity: 'Surya', meaning: 'Travel, service, and mindful self-care.' },
  { name: 'Krishna Ashtami', sanskrit: 'कृष्ण अष्टमी', deity: 'Rudra / Kali', meaning: 'Sacred reflection, Bhairava or Devi contemplation.' },
  { name: 'Krishna Navami', sanskrit: 'कृष्ण नवमी', deity: 'Durga', meaning: 'Rikta tithi; favors clearing obstacles and inner resolve.' },
  { name: 'Krishna Dashami', sanskrit: 'कृष्ण दशमी', deity: 'Dharma', meaning: 'Duty, order, completion of vows, and calm action.' },
  { name: 'Krishna Ekadashi', sanskrit: 'कृष्ण एकादशी', deity: 'Vishnu', meaning: 'Sacred fasting day for introspection, lightness, and devotion.' },
  { name: 'Krishna Dwadashi', sanskrit: 'कृष्ण द्वादशी', deity: 'Vishnu', meaning: 'Parana day—sharing food, gratitude, and quiet service.' },
  { name: 'Krishna Trayodashi', sanskrit: 'कृष्ण त्रयोदशी', deity: 'Shiva', meaning: 'Pradosh Vrat evening prayers for serenity and grace.' },
  { name: 'Krishna Chaturdashi', sanskrit: 'कृष्ण चतुर्दशी', deity: 'Shiva', meaning: 'Masik Shivaratri—deep meditation and letting go.' },
  { name: 'Amavasya', sanskrit: 'अमावस्या', deity: 'Pitrs', meaning: 'New Moon—honoring ancestors, silence, and resetting intentions.' },
];

export const TITHI_LOCATIVE_SANSKRIT: string[] = [
  'शुक्लप्रतिपदायां', 'शुक्लद्वितीयायां', 'शुक्लतृतीयायां', 'शुक्लचतुर्थ्यां', 'शुक्लपञ्चम्यां',
  'शुक्लषष्ठ्यां', 'शुक्लसप्तम्यां', 'शुक्लाष्टम्यां', 'शुक्लनवम्यां', 'शुक्लदशम्यां',
  'शुक्लैकादश्यां', 'शुक्लद्वादश्यां', 'शुक्लत्रयोदश्यां', 'शुक्लचतुर्दश्यां', 'पूर्णिमायां',
  'कृष्णप्रतिपदायां', 'कृष्णद्वितीयायां', 'कृष्णतृतीयायां', 'कृष्णचतुर्थ्यां', 'कृष्णपञ्चम्यां',
  'कृष्णषष्ठ्यां', 'कृष्णसप्तम्यां', 'कृष्णाष्टम्यां', 'कृष्णनवम्यां', 'कृष्णदशम्यां',
  'कृष्णैकादश्यां', 'कृष्णद्वादश्यां', 'कृष्णत्रयोदश्यां', 'कृष्णचतुर्दश्यां', 'अमावास्यायां',
];

export const TITHI_LOCATIVE_IAST: string[] = [
  'śukla-pratipadāyāṁ', 'śukla-dvitīyāyāṁ', 'śukla-tṛtīyāyāṁ', 'śukla-caturthyāṁ', 'śukla-pañcamyāṁ',
  'śukla-ṣaṣṭhyāṁ', 'śukla-saptamyāṁ', 'śukla-aṣṭamyāṁ', 'śukla-navamyāṁ', 'śukla-daśamyāṁ',
  'śukla-ekādaśyāṁ', 'śukla-dvādaśyāṁ', 'śukla-trayodaśyāṁ', 'śukla-caturdaśyāṁ', 'pūrṇimāyāṁ',
  'kṛṣṇa-pratipadāyāṁ', 'kṛṣṇa-dvitīyāyāṁ', 'kṛṣṇa-tṛtīyāyāṁ', 'kṛṣṇa-caturthyāṁ', 'kṛṣṇa-pañcamyāṁ',
  'kṛṣṇa-ṣaṣṭhyāṁ', 'kṛṣṇa-saptamyāṁ', 'kṛṣṇa-aṣṭamyāṁ', 'kṛṣṇa-navamyāṁ', 'kṛṣṇa-daśamyāṁ',
  'kṛṣṇa-ekādaśyāṁ', 'kṛṣṇa-dvādaśyāṁ', 'kṛṣṇa-trayodaśyāṁ', 'kṛṣṇa-caturdaśyāṁ', 'amāvāsyāyāṁ',
];

export interface NakshatraMeta extends NameMeta {
  lord: string; // Vimshottari lord
  gan: 'Deva' | 'Manushya' | 'Rakshasa';
  yoni: string;
  nadi: 'Adi' | 'Madhya' | 'Antya';
  amritGhati: number; // start offset in 60-ghati scale for Amrit Kaal
  varjyamGhati: number; // start offset in 60-ghati scale for Varjyam (Tyajya Kala)
  nature: 'fixed' | 'movable' | 'soft' | 'sharp' | 'swift' | 'mixed' | 'fierce';
}

export const NAKSHATRA_META: NakshatraMeta[] = [
  { name: 'Ashwini', sanskrit: 'अश्विनी', deity: 'Ashwini Kumaras', lord: 'Ketu', gan: 'Deva', yoni: 'Horse', nadi: 'Adi', amritGhati: 42, varjyamGhati: 50, nature: 'swift', meaning: 'Swift healing, new starts, journeys, and energetic action.' },
  { name: 'Bharani', sanskrit: 'भरणी', deity: 'Yama', lord: 'Venus', gan: 'Manushya', yoni: 'Elephant', nadi: 'Madhya', amritGhati: 48, varjyamGhati: 24, nature: 'fierce', meaning: 'Transformation, endurance, discipline, and creative gestation.' },
  { name: 'Krittika', sanskrit: 'कृत्तिका', deity: 'Agni', lord: 'Sun', gan: 'Rakshasa', yoni: 'Sheep', nadi: 'Antya', amritGhati: 54, varjyamGhati: 30, nature: 'mixed', meaning: 'Purification, sharp discernment, cooking, and decisive action.' },
  { name: 'Rohini', sanskrit: 'रोहिणी', deity: 'Brahma', lord: 'Moon', gan: 'Manushya', yoni: 'Serpent', nadi: 'Antya', amritGhati: 52, varjyamGhati: 40, nature: 'fixed', meaning: 'Abundance, fertility, homebuilding, art, and lasting growth.' },
  { name: 'Mrigashira', sanskrit: 'मृगशिरा', deity: 'Soma', lord: 'Mars', gan: 'Deva', yoni: 'Serpent', nadi: 'Madhya', amritGhati: 38, varjyamGhati: 14, nature: 'soft', meaning: 'Curiosity, gentle exploration, friendship, and learning.' },
  { name: 'Ardra', sanskrit: 'आर्द्रा', deity: 'Rudra', lord: 'Rahu', gan: 'Manushya', yoni: 'Dog', nadi: 'Adi', amritGhati: 35, varjyamGhati: 21, nature: 'sharp', meaning: 'Clarity after storms, research, effort, and renewal.' },
  { name: 'Punarvasu', sanskrit: 'पुनर्वसु', deity: 'Aditi', lord: 'Jupiter', gan: 'Deva', yoni: 'Cat', nadi: 'Adi', amritGhati: 54, varjyamGhati: 30, nature: 'movable', meaning: 'Return of goodness, travel, vehicles, and fresh optimism.' },
  { name: 'Pushya', sanskrit: 'पुष्य', deity: 'Brihaspati', lord: 'Saturn', gan: 'Deva', yoni: 'Sheep', nadi: 'Madhya', amritGhati: 44, varjyamGhati: 20, nature: 'swift', meaning: 'Supreme nourishment—one of the most auspicious stars for growth.' },
  { name: 'Ashlesha', sanskrit: 'आश्लेषा', deity: 'Nagas', lord: 'Mercury', gan: 'Rakshasa', yoni: 'Cat', nadi: 'Antya', amritGhati: 56, varjyamGhati: 32, nature: 'sharp', meaning: 'Deep insight, kundalini focus, strategy, and introspection.' },
  { name: 'Magha', sanskrit: 'मघा', deity: 'Pitrs', lord: 'Ketu', gan: 'Rakshasa', yoni: 'Rat', nadi: 'Antya', amritGhati: 54, varjyamGhati: 30, nature: 'fierce', meaning: 'Ancestral honor, dignity, heritage, and leadership.' },
  { name: 'Purva Phalguni', sanskrit: 'पूर्वा फाल्गुनी', deity: 'Bhaga', lord: 'Venus', gan: 'Manushya', yoni: 'Rat', nadi: 'Madhya', amritGhati: 44, varjyamGhati: 20, nature: 'fierce', meaning: 'Joy, rest, affection, creativity, and celebrating life.' },
  { name: 'Uttara Phalguni', sanskrit: 'उत्तरा फाल्गुनी', deity: 'Aryaman', lord: 'Sun', gan: 'Manushya', yoni: 'Cow', nadi: 'Adi', amritGhati: 42, varjyamGhati: 18, nature: 'fixed', meaning: 'Commitments, marriage, partnerships, and lasting generosity.' },
  { name: 'Hasta', sanskrit: 'हस्त', deity: 'Savitr', lord: 'Moon', gan: 'Deva', yoni: 'Buffalo', nadi: 'Adi', amritGhati: 45, varjyamGhati: 21, nature: 'swift', meaning: 'Skillful hands, craft, trade, commerce, and clear execution.' },
  { name: 'Chitra', sanskrit: 'चित्रा', deity: 'Vishwakarma', lord: 'Mars', gan: 'Rakshasa', yoni: 'Tiger', nadi: 'Madhya', amritGhati: 44, varjyamGhati: 20, nature: 'soft', meaning: 'Architecture, design, beauty, and creative brilliance.' },
  { name: 'Swati', sanskrit: 'स्वाति', deity: 'Vayu', lord: 'Rahu', gan: 'Deva', yoni: 'Buffalo', nadi: 'Antya', amritGhati: 38, varjyamGhati: 14, nature: 'movable', meaning: 'Independence, adaptability, commerce, and graceful travel.' },
  { name: 'Vishakha', sanskrit: 'विशाखा', deity: 'Indra-Agni', lord: 'Jupiter', gan: 'Rakshasa', yoni: 'Tiger', nadi: 'Antya', amritGhati: 38, varjyamGhati: 14, nature: 'mixed', meaning: 'Determined purpose, goal setting, and dedicated effort.' },
  { name: 'Anuradha', sanskrit: 'अनुराधा', deity: 'Mitra', lord: 'Saturn', gan: 'Deva', yoni: 'Deer', nadi: 'Madhya', amritGhati: 34, varjyamGhati: 10, nature: 'soft', meaning: 'Devotion, loyal friendship, teamwork, and spiritual harmony.' },
  { name: 'Jyeshtha', sanskrit: 'ज्येष्ठा', deity: 'Indra', lord: 'Mercury', gan: 'Rakshasa', yoni: 'Deer', nadi: 'Adi', amritGhati: 38, varjyamGhati: 14, nature: 'sharp', meaning: 'Maturity, stewardship, protection, and wise responsibility.' },
  { name: 'Mula', sanskrit: 'मूल', deity: 'Nirriti', lord: 'Ketu', gan: 'Rakshasa', yoni: 'Dog', nadi: 'Adi', amritGhati: 44, varjyamGhati: 20, nature: 'sharp', meaning: 'Getting to the root, research, truth-seeking, and simplification.' },
  { name: 'Purva Ashadha', sanskrit: 'पूर्वाषाढ़ा', deity: 'Apas', lord: 'Venus', gan: 'Manushya', yoni: 'Monkey', nadi: 'Madhya', amritGhati: 48, varjyamGhati: 24, nature: 'fierce', meaning: 'Confidence, invigoration, creative flow, and perseverance.' },
  { name: 'Uttara Ashadha', sanskrit: 'उत्तराषाढ़ा', deity: 'Vishwadevas', lord: 'Sun', gan: 'Manushya', yoni: 'Mongoose', nadi: 'Antya', amritGhati: 44, varjyamGhati: 20, nature: 'fixed', meaning: 'Lasting victory, integrity, foundations, and sacred vows.' },
  { name: 'Shravana', sanskrit: 'श्रवण', deity: 'Vishnu', lord: 'Moon', gan: 'Deva', yoni: 'Monkey', nadi: 'Antya', amritGhati: 34, varjyamGhati: 10, nature: 'movable', meaning: 'Deep listening, study, sacred sound, and wise counsel.' },
  { name: 'Dhanishta', sanskrit: 'धनिष्ठा', deity: 'Vasus', lord: 'Mars', gan: 'Rakshasa', yoni: 'Lion', nadi: 'Madhya', amritGhati: 34, varjyamGhati: 10, nature: 'movable', meaning: 'Rhythm, music, prosperity, and group harmony.' },
  { name: 'Shatabhisha', sanskrit: 'शतभिषा', deity: 'Varuna', lord: 'Rahu', gan: 'Rakshasa', yoni: 'Horse', nadi: 'Adi', amritGhati: 42, varjyamGhati: 18, nature: 'movable', meaning: 'Healing, medicine, astronomy, and quiet contemplation.' },
  { name: 'Purva Bhadrapada', sanskrit: 'पूर्व भाद्रपद', deity: 'Aja Ekapada', lord: 'Jupiter', gan: 'Manushya', yoni: 'Lion', nadi: 'Adi', amritGhati: 40, varjyamGhati: 16, nature: 'fierce', meaning: 'Idealism, spiritual fire, and far-sighted vision.' },
  { name: 'Uttara Bhadrapada', sanskrit: 'उत्तर भाद्रपद', deity: 'Ahir Budhnya', lord: 'Saturn', gan: 'Manushya', yoni: 'Cow', nadi: 'Madhya', amritGhati: 48, varjyamGhati: 24, nature: 'fixed', meaning: 'Serenity, depth, charity, and stable long-term building.' },
  { name: 'Revati', sanskrit: 'रेवती', deity: 'Pushan', lord: 'Mercury', gan: 'Deva', yoni: 'Elephant', nadi: 'Antya', amritGhati: 54, varjyamGhati: 30, nature: 'soft', meaning: 'Safe journeys, compassion, completion, and gentle prosperity.' },
];

export const YOGA_NAMES: NameMeta[] = [
  { name: 'Vishkambha', sanskrit: 'विष्कुम्भ', deity: 'Yama', meaning: 'Supported effort; avoid starting the very first minutes.' },
  { name: 'Priti', sanskrit: 'प्रीति', deity: 'Vishnu', meaning: 'Affection, goodwill, and pleasant relationships.' },
  { name: 'Ayushman', sanskrit: 'आयुष्मान्', deity: 'Chandra', meaning: 'Longevity, health, and vitality.' },
  { name: 'Saubhagya', sanskrit: 'सौभाग्य', deity: 'Brahma', meaning: 'Good fortune, grace, and auspicious harmony.' },
  { name: 'Shobhana', sanskrit: 'शोभन', deity: 'Brihaspati', meaning: 'Radiance, beauty, and uplifting deeds.' },
  { name: 'Atiganda', sanskrit: 'अतिगण्ड', deity: 'Chandra', meaning: 'Exercise extra care and patience in new ventures.' },
  { name: 'Sukarma', sanskrit: 'सुकर्मा', deity: 'Indra', meaning: 'Virtuous action; favorable for charitable and noble work.' },
  { name: 'Dhriti', sanskrit: 'धृति', deity: 'Apas', meaning: 'Steadfastness, patience, and sustaining foundations.' },
  { name: 'Shula', sanskrit: 'शूल', deity: 'Sarpa', meaning: 'Sharp focus; keep communication calm and clear.' },
  { name: 'Ganda', sanskrit: 'गण्ड', deity: 'Agni', meaning: 'Threshold energy; pause before major commitments.' },
  { name: 'Vriddhi', sanskrit: 'वृद्धि', deity: 'Surya', meaning: 'Growth, increase, and expansion of good work.' },
  { name: 'Dhruva', sanskrit: 'ध्रुव', deity: 'Bhumi', meaning: 'Permanence—ideal for enduring commitments and homes.' },
  { name: 'Vyaghata', sanskrit: 'व्याघात', deity: 'Vayu', meaning: 'Dynamic friction; double-check plans before acting.' },
  { name: 'Harshana', sanskrit: 'हर्षण', deity: 'Bhaga', meaning: 'Joy, cheerfulness, and celebratory occasions.' },
  { name: 'Vajra', sanskrit: 'वज्र', deity: 'Varuna', meaning: 'Diamond strength; firm resolve and resilience.' },
  { name: 'Siddhi', sanskrit: 'सिद्धि', deity: 'Ganesha', meaning: 'Accomplishment—supports mastery and successful outcomes.' },
  { name: 'Vyatipata', sanskrit: 'व्यतीपात', deity: 'Rudra', meaning: 'Better for prayer, mantra, and charity than new launches.' },
  { name: 'Variyana', sanskrit: 'वरीयान्', deity: 'Kubera', meaning: 'Ease, comfort, and prosperity.' },
  { name: 'Parigha', sanskrit: 'परिघ', deity: 'Vishwakarma', meaning: 'Guarded energy; useful for protection and discipline.' },
  { name: 'Shiva', sanskrit: 'शिव', deity: 'Mitra', meaning: 'Auspicious serenity, grace, and inner peace.' },
  { name: 'Siddha', sanskrit: 'सिद्ध', deity: 'Kartikeya', meaning: 'Perfection and smooth completion of endeavors.' },
  { name: 'Sadhya', sanskrit: 'साध्य', deity: 'Savitr', meaning: 'Achievable goals through steady, disciplined work.' },
  { name: 'Shubha', sanskrit: 'शुभ', deity: 'Lakshmi', meaning: 'Pure auspiciousness and blessing for good deeds.' },
  { name: 'Shukla', sanskrit: 'शुक्ल', deity: 'Parvati', meaning: 'Bright clarity, purity, and inspired study.' },
  { name: 'Brahma', sanskrit: 'ब्रह्म', deity: 'Ashwini Kumaras', meaning: 'Wisdom, sacred learning, and elevated thinking.' },
  { name: 'Indra', sanskrit: 'इन्द्र', deity: 'Pitrs', meaning: 'Dignity, leadership, and strong execution.' },
  { name: 'Vaidhriti', sanskrit: 'वैधृति', deity: 'Diti', meaning: 'Quiet contemplation and charity over big launches.' },
];

export const KARANA_META: NameMeta[] = [
  { name: 'Bava', sanskrit: 'बव', deity: 'Indra', meaning: 'Auspicious for auspicious beginnings and nourishment.' },
  { name: 'Balava', sanskrit: 'बालव', deity: 'Brahma', meaning: 'Strength and vitality; favors sacred rituals and learning.' },
  { name: 'Kaulava', sanskrit: 'कौलव', deity: 'Mitra', meaning: 'Friendship, kinship, and harmonious meetings.' },
  { name: 'Taitila', sanskrit: 'तैतिल', deity: 'Aryaman', meaning: 'Grace, honor, and domestic wellbeing.' },
  { name: 'Garaja', sanskrit: 'गरज', deity: 'Bhumi', meaning: 'Solid practical work, farming, and foundations.' },
  { name: 'Vanija', sanskrit: 'वणिज', deity: 'Lakshmi', meaning: 'Trade, commerce, fair exchange, and agreements.' },
  { name: 'Vishti (Bhadra)', sanskrit: 'विष्टि (भद्रा)', deity: 'Yama', meaning: 'Bhadra period—traditionally avoided for auspicious launches.' },
  { name: 'Shakuni', sanskrit: 'शकुनि', deity: 'Kali', meaning: 'Fixed Karana; suited to medicine, herbs, and quiet work.' },
  { name: 'Chatushpada', sanskrit: 'चतुष्पद', deity: 'Rudra', meaning: 'Fixed Karana; charity, care for animals, and devotion.' },
  { name: 'Naga', sanskrit: 'नाग', deity: 'Nagas', meaning: 'Fixed Karana; protective rituals and introspection.' },
  { name: 'Kimstughna', sanskrit: 'किंस्तुघ्न', deity: 'Vayu', meaning: 'Fixed Karana; fresh auspicious starts and renewal.' },
];

export const VARA_META = [
  { name: 'Sunday', sanskrit: 'रविवार (Ravivara)', lord: 'Sun', meaning: 'Vitality, honor, health, and father figures.' },
  { name: 'Monday', sanskrit: 'सोमवार (Somavara)', lord: 'Moon', meaning: 'Calm mind, Shiva worship, care, and travel.' },
  { name: 'Tuesday', sanskrit: 'मंगलवार (Mangalavara)', lord: 'Mars', meaning: 'Courage, Hanuman worship, energy, and resolving debts.' },
  { name: 'Wednesday', sanskrit: 'बुधवार (Budhavara)', lord: 'Mercury', meaning: 'Intellect, learning, commerce, and clear speech.' },
  { name: 'Thursday', sanskrit: 'गुरुवार (Guruvara)', lord: 'Jupiter', meaning: 'Wisdom, teachers, auspicious ceremonies, and growth.' },
  { name: 'Friday', sanskrit: 'शुक्रवार (Shukravara)', lord: 'Venus', meaning: 'Harmony, Lakshmi worship, art, and comfort.' },
  { name: 'Saturday', sanskrit: 'शनिवार (Shanivara)', lord: 'Saturn', meaning: 'Discipline, patience, service, and honoring ancestors.' },
];

export const RASHI_META = [
  { name: 'Mesha (Aries)', short: 'Mesha', sanskrit: 'मेष', lord: 'Mars', element: 'Fire' },
  { name: 'Vrishabha (Taurus)', short: 'Vrishabha', sanskrit: 'वृषभ', lord: 'Venus', element: 'Earth' },
  { name: 'Mithuna (Gemini)', short: 'Mithuna', sanskrit: 'मिथुन', lord: 'Mercury', element: 'Air' },
  { name: 'Karka (Cancer)', short: 'Karka', sanskrit: 'कर्क', lord: 'Moon', element: 'Water' },
  { name: 'Simha (Leo)', short: 'Simha', sanskrit: 'सिंह', lord: 'Sun', element: 'Fire' },
  { name: 'Kanya (Virgo)', short: 'Kanya', sanskrit: 'कन्या', lord: 'Mercury', element: 'Earth' },
  { name: 'Tula (Libra)', short: 'Tula', sanskrit: 'तुला', lord: 'Venus', element: 'Air' },
  { name: 'Vrishchika (Scorpio)', short: 'Vrishchika', sanskrit: 'वृश्चिक', lord: 'Mars', element: 'Water' },
  { name: 'Dhanu (Sagittarius)', short: 'Dhanu', sanskrit: 'धनु', lord: 'Jupiter', element: 'Fire' },
  { name: 'Makara (Capricorn)', short: 'Makara', sanskrit: 'मकर', lord: 'Saturn', element: 'Earth' },
  { name: 'Kumbha (Aquarius)', short: 'Kumbha', sanskrit: 'कुम्भ', lord: 'Saturn', element: 'Air' },
  { name: 'Meena (Pisces)', short: 'Meena', sanskrit: 'मीन', lord: 'Jupiter', element: 'Water' },
];

export const LUNAR_MONTHS = [
  { name: 'Chaitra', sanskrit: 'चैत्र', tamil: 'Chithirai', bengali: 'Boishakh', malayalam: 'Medam', gujarati: 'Chaitra' },
  { name: 'Vaishakha', sanskrit: 'वैशाख', tamil: 'Vaikasi', bengali: 'Jyoishtho', malayalam: 'Edavam', gujarati: 'Vaishakh' },
  { name: 'Jyeshtha', sanskrit: 'ज्येष्ठ', tamil: 'Aani', bengali: 'Asharh', malayalam: 'Mithunam', gujarati: 'Jeth' },
  { name: 'Ashadha', sanskrit: 'आषाढ़', tamil: 'Aadi', bengali: 'Shrabon', malayalam: 'Karkidakam', gujarati: 'Ashadh' },
  { name: 'Shravana', sanskrit: 'श्रावण', tamil: 'Avani', bengali: 'Bhadro', malayalam: 'Chingam', gujarati: 'Shravan' },
  { name: 'Bhadrapada', sanskrit: 'भाद्रपद', tamil: 'Purattasi', bengali: 'Ashwin', malayalam: 'Kanni', gujarati: 'Bhadarvo' },
  { name: 'Ashwin', sanskrit: 'आश्विन', tamil: 'Aippasi', bengali: 'Kartik', malayalam: 'Thulam', gujarati: 'Aso' },
  { name: 'Kartika', sanskrit: 'कार्तिक', tamil: 'Karthigai', bengali: 'Agrahayan', malayalam: 'Vrishchikam', gujarati: 'Kartak' },
  { name: 'Margashirsha', sanskrit: 'मार्गशीर्ष', tamil: 'Margazhi', bengali: 'Poush', malayalam: 'Dhanu', gujarati: 'Magshar' },
  { name: 'Pausha', sanskrit: 'पौष', tamil: 'Thai', bengali: 'Magh', malayalam: 'Makaram', gujarati: 'Posh' },
  { name: 'Magha', sanskrit: 'माघ', tamil: 'Maasi', bengali: 'Falgun', malayalam: 'Kumbham', gujarati: 'Maha' },
  { name: 'Phalguna', sanskrit: 'फाल्गुन', tamil: 'Panguni', bengali: 'Chaitra', malayalam: 'Meenam', gujarati: 'Fagan' },
];

export const SAMVATSARA_NAMES: { name: string; sanskrit: string }[] = [
  { name: 'Prabhava', sanskrit: 'प्रभव' }, { name: 'Vibhava', sanskrit: 'विभव' }, { name: 'Shukla', sanskrit: 'शुक्ल' },
  { name: 'Pramodoota', sanskrit: 'प्रमोदूत' }, { name: 'Prajothpatti', sanskrit: 'प्रजोत्पत्ति' }, { name: 'Angirasa', sanskrit: 'आङ्गिरस' },
  { name: 'Shrimukha', sanskrit: 'श्रीमुख' }, { name: 'Bhava', sanskrit: 'भाव' }, { name: 'Yuva', sanskrit: 'युव' },
  { name: 'Dhatu', sanskrit: 'धातु' }, { name: 'Ishvara', sanskrit: 'ईश्वर' }, { name: 'Bahudhanya', sanskrit: 'बहुधान्य' },
  { name: 'Pramathi', sanskrit: 'प्रमाथी' }, { name: 'Vikrama', sanskrit: 'विक्रम' }, { name: 'Vrisha', sanskrit: 'वृष' },
  { name: 'Chitrabhanu', sanskrit: 'चित्रभानु' }, { name: 'Svabhanu', sanskrit: 'स्वभानु' }, { name: 'Tarana', sanskrit: 'तारण' },
  { name: 'Parthiva', sanskrit: 'पार्थिव' }, { name: 'Vyaya', sanskrit: 'व्यय' }, { name: 'Sarvajit', sanskrit: 'सर्वजित्' },
  { name: 'Sarvadhari', sanskrit: 'सर्वधारी' }, { name: 'Virodhi', sanskrit: 'विरोधी' }, { name: 'Vikriti', sanskrit: 'विकृति' },
  { name: 'Khara', sanskrit: 'खर' }, { name: 'Nandana', sanskrit: 'नन्दन' }, { name: 'Vijaya', sanskrit: 'विजय' },
  { name: 'Jaya', sanskrit: 'जय' }, { name: 'Manmatha', sanskrit: 'मन्मथ' }, { name: 'Durmukhi', sanskrit: 'दुर्मुखी' },
  { name: 'Hevilambi', sanskrit: 'हेविलम्बी' }, { name: 'Vilambi', sanskrit: 'विलम्बी' }, { name: 'Vikari', sanskrit: 'विकारी' },
  { name: 'Sharvari', sanskrit: 'शार्वरी' }, { name: 'Plava', sanskrit: 'प्लव' }, { name: 'Shubhakrit', sanskrit: 'शुभकृत्' },
  { name: 'Shobhakrit', sanskrit: 'शोभकृत्' }, { name: 'Krodhi', sanskrit: 'क्रोधी' }, { name: 'Vishvavasu', sanskrit: 'विश्वावसु' },
  { name: 'Parabhava', sanskrit: 'पराभव' }, { name: 'Plavanga', sanskrit: 'प्लवङ्ग' }, { name: 'Kilaka', sanskrit: 'कीलक' },
  { name: 'Saumya', sanskrit: 'सौम्य' }, { name: 'Sadharana', sanskrit: 'साधारण' }, { name: 'Virodhikrit', sanskrit: 'विरोधिकृत्' },
  { name: 'Paridhavi', sanskrit: 'परिधावी' }, { name: 'Pramadicha', sanskrit: 'प्रमादीच' }, { name: 'Ananda', sanskrit: 'आनन्द' },
  { name: 'Rakshasa', sanskrit: 'राक्षस' }, { name: 'Nala', sanskrit: 'नल' }, { name: 'Pingala', sanskrit: 'पिङ्गल' },
  { name: 'Kalayukti', sanskrit: 'कालयुक्त' }, { name: 'Siddharthi', sanskrit: 'सिद्धार्थी' }, { name: 'Raudri', sanskrit: 'रौद्री' },
  { name: 'Durmati', sanskrit: 'दुर्मति' }, { name: 'Dundubhi', sanskrit: 'दुन्दुभि' }, { name: 'Rudhirodgari', sanskrit: 'रुधिरोद्गारी' },
  { name: 'Raktakshi', sanskrit: 'रक्ताक्षी' }, { name: 'Krodhana', sanskrit: 'क्रोधन' }, { name: 'Akshaya', sanskrit: 'अक्षय' },
];

export const RITU_META = [
  { name: 'Vasanta', sanskrit: 'वसन्त ऋतु', season: 'Spring' },
  { name: 'Grishma', sanskrit: 'ग्रीष्म ऋतु', season: 'Summer' },
  { name: 'Varsha', sanskrit: 'वर्षा ऋतु', season: 'Monsoon' },
  { name: 'Sharad', sanskrit: 'शरद ऋतु', season: 'Autumn' },
  { name: 'Hemanta', sanskrit: 'हेमन्त ऋतु', season: 'Pre-Winter' },
  { name: 'Shishira', sanskrit: 'शिशिर ऋतु', season: 'Winter' },
];

export const TARABALA_META: { name: string; sanskrit: string; status: 'auspicious' | 'neutral' | 'caution'; advice: string }[] = [
  { name: 'Janma', sanskrit: 'जन्म तारा', status: 'neutral', advice: 'Personal renewal day; keep routines calm and grounded.' },
  { name: 'Sampat', sanskrit: 'सम्पत् तारा', status: 'auspicious', advice: 'Prosperity & growth; strong for finances, learning, and new efforts.' },
  { name: 'Vipat', sanskrit: 'विपत् तारा', status: 'caution', advice: 'Take extra care with timing, travel, and important commitments.' },
  { name: 'Kshema', sanskrit: 'क्षेम तारा', status: 'auspicious', advice: 'Wellbeing & protection; ideal for family, health, and steady progress.' },
  { name: 'Pratyak', sanskrit: 'प्रत्यक् तारा', status: 'caution', advice: 'Mild friction; double-check details and stay patient.' },
  { name: 'Sadhana', sanskrit: 'साधन तारा', status: 'auspicious', advice: 'Accomplishment; favorable for focused execution and auspicious tasks.' },
  { name: 'Naidhana', sanskrit: 'नैधन तारा', status: 'caution', advice: 'Low energy for big launches; favor prayer, rest, and routine.' },
  { name: 'Mitra', sanskrit: 'मित्र तारा', status: 'auspicious', advice: 'Supportive friendships, teamwork, and smooth communication.' },
  { name: 'Ati-Mitra', sanskrit: 'अति-मित्र तारा', status: 'auspicious', advice: 'Deeply favorable day for harmony, important meetings, and beginnings.' },
];

export const EKADASHI_NAMES: Record<string, string> = {
  'Chaitra-Shukla': 'Kamada Ekadashi',
  'Chaitra-Krishna': 'Papamochani Ekadashi',
  'Vaishakha-Shukla': 'Mohini Ekadashi',
  'Vaishakha-Krishna': 'Varuthini Ekadashi',
  'Jyeshtha-Shukla': 'Nirjala Ekadashi',
  'Jyeshtha-Krishna': 'Apara Ekadashi',
  'Ashadha-Shukla': 'Devshayani Ekadashi',
  'Ashadha-Krishna': 'Yogini Ekadashi',
  'Shravana-Shukla': 'Shravana Putrada Ekadashi',
  'Shravana-Krishna': 'Kamika Ekadashi',
  'Bhadrapada-Shukla': 'Parsva (Parivartini) Ekadashi',
  'Bhadrapada-Krishna': 'Aja Ekadashi',
  'Ashwin-Shukla': 'Papankusha Ekadashi',
  'Ashwin-Krishna': 'Indira Ekadashi',
  'Kartika-Shukla': 'Dev Uthani (Prabodhini) Ekadashi',
  'Kartika-Krishna': 'Rama Ekadashi',
  'Margashirsha-Shukla': 'Mokshada Ekadashi',
  'Margashirsha-Krishna': 'Utpanna Ekadashi',
  'Pausha-Shukla': 'Pausha Putrada Ekadashi',
  'Pausha-Krishna': 'Saphala Ekadashi',
  'Magha-Shukla': 'Jaya Ekadashi',
  'Magha-Krishna': 'Shattila Ekadashi',
  'Phalguna-Shukla': 'Amalaki Ekadashi',
  'Phalguna-Krishna': 'Vijaya Ekadashi',
};

export const VIMSHOTTARI_ORDER = [
  { lord: 'Ketu', sanskrit: 'केतु', years: 7 },
  { lord: 'Venus', sanskrit: 'शुक्र', years: 20 },
  { lord: 'Sun', sanskrit: 'सूर्य', years: 6 },
  { lord: 'Moon', sanskrit: 'चन्द्र', years: 10 },
  { lord: 'Mars', sanskrit: 'मङ्गल', years: 7 },
  { lord: 'Rahu', sanskrit: 'राहु', years: 18 },
  { lord: 'Jupiter', sanskrit: 'गुरु', years: 16 },
  { lord: 'Saturn', sanskrit: 'शनि', years: 19 },
  { lord: 'Mercury', sanskrit: 'बुध', years: 17 },
];

export const GRAHA_SANSKRIT: Record<string, string> = {
  Sun: 'सूर्य',
  Moon: 'चन्द्र',
  Mars: 'मङ्गल',
  Mercury: 'बुध',
  Jupiter: 'गुरु',
  Venus: 'शुक्र',
  Saturn: 'शनि',
  Rahu: 'राहु',
  Ketu: 'केतु',
};

export const GRAHA_SHORT: Record<string, string> = {
  Sun: 'Su',
  Moon: 'Mo',
  Mars: 'Ma',
  Mercury: 'Me',
  Jupiter: 'Ju',
  Venus: 'Ve',
  Saturn: 'Sa',
  Rahu: 'Ra',
  Ketu: 'Ke',
};

export const DEFAULT_CHOGHADIYA_SLOTS = {
  Udveg: { sanskrit: 'उद्वेग', lord: 'Sun', quality: 'avoid' as const, note: 'Unsettled; routine or government tasks.' },
  Char: { sanskrit: 'चर', lord: 'Venus', quality: 'neutral' as const, note: 'Good for travel, movement, and flexible work.' },
  Labh: { sanskrit: 'लाभ', lord: 'Mercury', quality: 'good' as const, note: 'Gain & progress; commerce, study, and skills.' },
  Amrit: { sanskrit: 'अमृत', lord: 'Moon', quality: 'best' as const, note: 'Most auspicious for all important undertakings.' },
  Kaal: { sanskrit: 'काल', lord: 'Saturn', quality: 'avoid' as const, note: 'Avoid launching new auspicious ventures.' },
  Shubh: { sanskrit: 'शुभ', lord: 'Jupiter', quality: 'best' as const, note: 'Pure auspiciousness for ceremonies and vows.' },
  Rog: { sanskrit: 'रोग', lord: 'Mars', quality: 'avoid' as const, note: 'Best avoided for auspicious starts or disputes.' },
};

// Day Choghadiya start order index into CYCLE below
export const CHOGHADIYA_CYCLE = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'] as const;
export const DAY_CHOGHADIYA_START = [0, 3, 6, 2, 5, 1, 4]; // Sun..Sat
export const NIGHT_CHOGHADIYA_START = [5, 1, 4, 0, 3, 6, 2]; // Sun..Sat (Shubh, Char, Rog, Udveg, Amrit, Kaal, Labh)

// Chaldean order for Hora: Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon
export const HORA_CHALDEAN_ORDER = [
  { planet: 'Saturn', sanskrit: 'शनि', favorableFor: 'Discipline, long-term planning, service, and patience.' },
  { planet: 'Jupiter', sanskrit: 'गुरु', favorableFor: 'Wisdom, ceremonies, learning, finance, and blessings.' },
  { planet: 'Mars', sanskrit: 'मङ्गल', favorableFor: 'Energy, physical effort, engineering, and decisive work.' },
  { planet: 'Sun', sanskrit: 'सूर्य', favorableFor: 'Leadership, authority, health, and important outreach.' },
  { planet: 'Venus', sanskrit: 'शुक्र', favorableFor: 'Art, harmony, relationships, comfort, and celebrations.' },
  { planet: 'Mercury', sanskrit: 'बुध', favorableFor: 'Communication, trade, writing, contracts, and travel.' },
  { planet: 'Moon', sanskrit: 'चन्द्र', favorableFor: 'Care, calm thinking, devotion, home, and journeys.' },
];
// Starting Chaldean index for each weekday (0=Sun -> index 3, 1=Mon -> 6, 2=Tue -> 2, 3=Wed -> 5, 4=Thu -> 1, 5=Fri -> 4, 6=Sat -> 0)
export const WEEKDAY_HORA_START = [3, 6, 2, 5, 1, 4, 0];
