import { db } from './db.ts';
import { hashPassword } from './auth.ts';

interface SeedProduct {
  slug: string;
  title: string;
  subtitle: string;
  brand: string;
  category: string;
  subcategory: string;
  price: number;
  original_price: number;
  rating: number;
  stock: number;
  is_prime: number;
  is_best_seller: number;
  is_arm_choice: number;
  is_deal: number;
  deal_claimed: number;
  subscribe_save_eligible: number;
  seller_name: string;
  image: string;
  images: string[];
  variants: { name: string; options: string[] }[];
  specs: Record<string, string>;
  highlights: string[];
  description: string;
  sold_count: number;
}

const CATALOG: SeedProduct[] = [
  // 1. ARM Silicon & Computers
  {
    slug: 'arm-probook-x16-ultra',
    title: 'ARM ProBook X16 Ultra Laptop — 16-Core ARMv9 Neural SoC, 32GB Unified RAM, 1TB NVMe SSD, 16" 120Hz OLED Display',
    subtitle: '22-hour battery life with whisper-quiet fanless burst architecture',
    brand: 'ARM Systems',
    category: 'Computers & Silicon',
    subcategory: 'Laptops',
    price: 1499.00,
    original_price: 1799.00,
    rating: 4.9,
    stock: 18,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 74,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Systems Official',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { name: 'Finish', options: ['Obsidian Slate', 'Titanium Silver', 'Midnight Blue'] },
      { name: 'Configuration', options: ['32GB RAM / 1TB SSD', '64GB RAM / 2TB SSD'] }
    ],
    specs: {
      Processor: '16-Core ARMv9.2 Cortex-X Ultra (4.3 GHz)',
      'Neural Engine': '64 TOPS Dedicated NPU',
      Memory: '32GB LPDDR5X Unified (8533 MT/s)',
      Storage: '1TB PCIe Gen4 NVMe SSD',
      Display: '16.0" 3.2K Tandem OLED, 120Hz ProMotion, 1000 nits HDR',
      Battery: 'Up to 22 Hours Video / 18 Hours Web',
      Weight: '1.62 kg (3.57 lbs)'
    },
    highlights: [
      'Next-gen 3nm 16-Core ARMv9 SoC delivers desktop workstation speeds on battery power',
      '16-inch 3.2K 120Hz OLED display with 100% DCI-P3 factory color calibration',
      'Three Thunderbolt / USB4 ports, HDMI 2.1, SD Express card reader, and Wi-Fi 7',
      'CNC-machined recycled aerospace aluminum chassis with studio 6-speaker array'
    ],
    description: 'Engineered for creators, AI engineers, and executive workflows, the ARM ProBook X16 Ultra combines relentless multi-core compute efficiency with an edge-to-edge 120Hz OLED display and multi-day battery endurance.',
    sold_count: 2450
  },
  {
    slug: 'arm-cortex-mini-workstation',
    title: 'ARM Studio Cube Mini Desktop — 12-Core ARM Workstation, 24GB RAM, 512GB SSD, Dual 8K Display Support, Wi-Fi 7',
    subtitle: 'Ultra-compact 5x5-inch aluminum desktop powerhouse',
    brand: 'ARM Systems',
    category: 'Computers & Silicon',
    subcategory: 'Desktops',
    price: 649.00,
    original_price: 799.00,
    rating: 4.8,
    stock: 34,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Systems Official',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { name: 'Storage', options: ['24GB / 512GB SSD', '32GB / 1TB SSD'] }
    ],
    specs: {
      Processor: '12-Core ARM Desktop SoC',
      Memory: '24GB Unified LPDDR5X',
      Storage: '512GB NVMe SSD',
      Networking: '10Gb Ethernet + Wi-Fi 7 + Bluetooth 5.4',
      Ports: '4x USB4, 2x USB-A 10Gbps, HDMI 2.1, 3.5mm Pro Audio'
    },
    highlights: [
      'Tiny 12.7cm footprint fits cleanly beneath any studio monitor',
      'Drives up to three 4K@144Hz or dual 8K@60Hz external displays simultaneously',
      'Draws under 9W at idle and 45W under full 12-core compilation loads'
    ],
    description: 'Reclaim your desk without sacrificing compile speed or local LLM inference. The ARM Studio Cube packs workstation I/O into a silent, cool-running block of anodized aluminum.',
    sold_count: 1180
  },
  {
    slug: 'ultraview-32-4k-oled-monitor',
    title: 'UltraView Pro 32" 4K UHD QD-OLED Creator & Gaming Monitor — 240Hz, 0.03ms, 90W USB-C KVM Dock, HDR TrueBlack 400',
    subtitle: 'Single-cable 90W laptop charging + built-in hardware KVM switch',
    brand: 'UltraView',
    category: 'Computers & Silicon',
    subcategory: 'Monitors',
    price: 899.00,
    original_price: 1149.00,
    rating: 4.8,
    stock: 12,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 1,
    deal_claimed: 82,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Retail Direct',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [{ name: 'Size', options: ['27" 1440p 360Hz', '32" 4K 240Hz'] }],
    specs: {
      Panel: '31.5" 3840x2160 QD-OLED Gen 3',
      'Refresh Rate': '240Hz Adaptive-Sync',
      'Color Gamut': '99.3% DCI-P3, Delta E < 1.0',
      Connectivity: 'USB-C (90W PD + DP Alt), 2x HDMI 2.1, DisplayPort 2.1',
      Stand: 'Height, Tilt, Swivel, Pivot + VESA 100x100'
    },
    highlights: [
      'Infinite OLED contrast with factory calibration report included in the box',
      '90W USB-C Power Delivery powers your laptop and routes peripherals through one cable',
      '3-year burn-in protection warranty backed by ARM Prime Concierge'
    ],
    description: 'Transition seamlessly between color-critical design work by day and tear-free 240Hz 4K gaming at night.',
    sold_count: 1620
  },
  {
    slug: 'keychron-halo-wireless-mechanical-keyboard',
    title: 'KeyCraft Halo75 QMK/VIA Wireless Custom Mechanical Keyboard — Gasket Mount, CNC Aluminum, Hot-Swappable Tactile Switches',
    subtitle: 'Tri-mode Bluetooth 5.3, 2.4GHz low-latency wireless, and braided USB-C',
    brand: 'KeyCraft',
    category: 'Computers & Silicon',
    subcategory: 'Accessories',
    price: 139.00,
    original_price: 169.00,
    rating: 4.7,
    stock: 48,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'KeyCraft Gear',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80'],
    variants: [
      { name: 'Switch Type', options: ['Tactile Brown', 'Linear Mint', 'Silent Fox'] },
      { name: 'Colorway', options: ['Carbon Slate', 'Lunar White'] }
    ],
    specs: {
      Layout: '75% Compact (82 Keys + Rotary Encoder Knob)',
      Case: '6063 CNC Anodized Aluminum',
      Battery: '4000mAh Li-Po (Up to 240 hrs backlight off)',
      Compatibility: 'Windows, macOS, Linux (Hardware Dip Switch)'
    },
    highlights: [
      'Double-gasket silicone mount with five acoustic dampening layers for rich thocky acoustics',
      'Full QMK and web-based VIA key remapping and macro programming without bloatware',
      'PBT double-shot shine-resistant keycaps with south-facing per-key RGB'
    ],
    description: 'Enthusiast custom mechanical typing feel ready right out of the box, complete with programmable aluminum volume knob.',
    sold_count: 3290
  },
  {
    slug: 'velocidrive-4tb-nvme-portable-ssd',
    title: 'VelociDrive Pro 4TB USB4 Portable NVMe SSD — Up to 3,800 MB/s Read, IP68 Waterproof & Drop Resistant Rugged Drive',
    subtitle: 'Direct ProRes 4K120 recording for smartphones, cameras, and workstations',
    brand: 'VelociDrive',
    category: 'Computers & Silicon',
    subcategory: 'Storage',
    price: 279.99,
    original_price: 349.99,
    rating: 4.8,
    stock: 60,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 1,
    deal_claimed: 61,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Retail Direct',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Capacity', options: ['1TB', '2TB', '4TB'] }],
    specs: {
      Capacity: '4TB NAND Flash',
      Interface: 'USB4 / Thunderbolt 4 (40Gbps)',
      'Max Sequential Read': '3,800 MB/s',
      Durability: 'IP68 Water/Dust + 3-Meter Drop Protection',
      Encryption: '256-bit AES Hardware Encryption'
    },
    highlights: [
      'Transfer 100GB of 8K RAW footage in under 32 seconds without thermal throttling',
      'Forged aluminum core wrapped in tactile elastomer bumper survives field production'
    ],
    description: 'Pocket-sized rugged NVMe storage engineered for traveling filmmakers, photographers, and cloud backup security.',
    sold_count: 4100
  },

  // 2. Electronics & Audio
  {
    slug: 'auralux-quietmax-anc-headphones',
    title: 'AuraLux QuietMax Pro Wireless Noise Cancelling Headphones — Adaptive Hybrid ANC, Spatial Audio, 60-Hour Battery, LDAC Hi-Res',
    subtitle: 'Plush protein-leather earcups + multipoint connection across laptop & phone',
    brand: 'AuraLux',
    category: 'Electronics & Audio',
    subcategory: 'Headphones',
    price: 249.00,
    original_price: 349.00,
    rating: 4.8,
    stock: 42,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 89,
    subscribe_save_eligible: 0,
    seller_name: 'AuraLux Official Store',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { name: 'Color', options: ['Matte Obsidian', 'Sandstone Cream', 'Midnight Forest'] }
    ],
    specs: {
      Drivers: '40mm Bio-Cellulose Dynamic Drivers',
      'Noise Cancellation': '8-Mic Adaptive Hybrid ANC (-48dB)',
      Codecs: 'LDAC, aptX Adaptive, AAC, SBC, USB-C Lossless',
      Battery: '60 Hours (ANC On) / 5-Min Quick Charge = 6 Hours',
      Weight: '254g'
    },
    highlights: [
      'Real-time acoustic ear-canal calibration cancels jet engine drone and office chatter',
      '6-mic AI wind-resistant beamforming ensures crystal-clear Zoom and phone calls anywhere',
      'Includes molded travel hardshell case, airplane adapter, USB-C cable, and 3.5mm AUX cord'
    ],
    description: 'Step into effortless silence and studio-grade soundstage with our flagship 60-hour over-ear wireless headphones.',
    sold_count: 8740
  },
  {
    slug: 'arm-phone-16-pro-5g',
    title: 'ARM NovaPhone 16 Pro 5G Unlocked Smartphone — 6.7" LTPO AMOLED, 50MP Periscope Triple Camera, 512GB, Titanium Frame',
    subtitle: 'Works globally on all 5G carriers with 7 years of OS & security updates',
    brand: 'ARM Mobile',
    category: 'Electronics & Audio',
    subcategory: 'Smartphones',
    price: 949.00,
    original_price: 1099.00,
    rating: 4.7,
    stock: 27,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Mobile Official',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [
      { name: 'Color', options: ['Natural Titanium', 'Deep Emerald', 'Graphite Black'] },
      { name: 'Storage', options: ['256GB', '512GB', '1TB'] }
    ],
    specs: {
      Display: '6.7" 1-120Hz LTPO Super AMOLED (2800 nits Peak)',
      Chipset: 'ARM Immortalis G925 Octa-Core 3nm',
      Cameras: '50MP Main OIS + 48MP Ultrawide + 50MP 5x Optical Periscope',
      Battery: '5400mAh Silicon-Carbon + 65W Fast Charge + Qi2 Magnetic Wireless',
      Protection: 'IP68 Water Resistant + Gorilla Armor Glass'
    },
    highlights: [
      '5x optical periscope telephoto captures razor-sharp concert and wildlife shots',
      'On-device live call translation, photo object eraser, and instant voice notes summarization',
      'Dual eSIM + physical Nano-SIM unlocked for 190+ international destinations'
    ],
    description: 'Flagship photography, Grade-5 titanium durability, and two-day silicon-carbon battery endurance in an unlocked 5G flagship.',
    sold_count: 5320
  },
  {
    slug: 'lumix-mirrorless-4k-creator-camera',
    title: 'OptiShot Z7 Full-Frame Mirrorless Camera Kit with 24-70mm f/2.8 Lens — 33MP Sensor, 4K60 10-Bit Video, 5-Axis IBIS',
    subtitle: 'Hybrid photo & cinema powerhouse with AI eye-tracking autofocus',
    brand: 'OptiShot',
    category: 'Electronics & Audio',
    subcategory: 'Cameras',
    price: 1899.00,
    original_price: 2199.00,
    rating: 4.9,
    stock: 9,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Photo & Cinema',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Bundle', options: ['Body + 24-70mm f/2.8', 'Body Only'] }],
    specs: {
      Sensor: '33MP Full-Frame BSI CMOS',
      Stabilization: '7.5-Stop 5-Axis In-Body Image Stabilization',
      Video: '4K 60p 10-Bit 4:2:2 Internal + S-Log3',
      Autofocus: '759 Phase-Detection Points with Human/Bird/Vehicle AI'
    },
    highlights: [
      'Weather-sealed magnesium alloy body built for demanding commercial shoots',
      'Dual UHS-II SD / CFexpress Type A slots for instant redundant backup'
    ],
    description: 'Breathtaking full-frame bokeh, instantaneous subject-recognition autofocus, and cinema-grade 10-bit color science.',
    sold_count: 680
  },
  {
    slug: 'sonicpulse-portable-bluetooth-speaker',
    title: 'SonicPulse Boom 360 Waterproof Portable Bluetooth Speaker — 40W Deep Bass, IP67 Floatable, 24H Playtime & USB-C Powerbank',
    subtitle: 'Pair up to 100 speakers wirelessly for outdoor patio & beach parties',
    brand: 'AuraLux',
    category: 'Electronics & Audio',
    subcategory: 'Speakers',
    price: 89.99,
    original_price: 129.99,
    rating: 4.7,
    stock: 85,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 1,
    deal_claimed: 53,
    subscribe_save_eligible: 0,
    seller_name: 'AuraLux Official Store',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Midnight Black', ' Alpine Teal', 'Sunset Coral'] }],
    specs: {
      Output: '40W RMS (Dual Woofers + Dual Silk Tweeters)',
      Waterproofing: 'IP67 Submersible & Floatable',
      Battery: '24 Hours + 15W Reverse USB-C Phone Charging',
      Connectivity: 'Bluetooth 5.4 Auracast'
    },
    highlights: [
      '360-degree omnidirectional acoustic array fills indoor rooms and outdoor campsites evenly',
      'Floats upright in pools and shrugs off sand, mud, and sudden downpours'
    ],
    description: 'Big, punchy room-filling bass in a rugged grab-and-go cylinder that charges your phone while playing all weekend.',
    sold_count: 6410
  },
  {
    slug: 'voltbrick-140w-gan-desktop-charger',
    title: 'VoltBrick Prime 140W 4-Port GaN III Fast Charger — Smart OLED Wattage Display, Foldable Plug for MacBook, ARM ProBook & Phone',
    subtitle: 'Replaces 4 bulky power bricks in one palm-sized travel cube',
    brand: 'VoltBrick',
    category: 'Electronics & Audio',
    subcategory: 'Charging',
    price: 54.99,
    original_price: 79.99,
    rating: 4.8,
    stock: 140,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Retail Direct',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Space Gray', 'Arctic Silver'] }],
    specs: {
      'Max Output': '140W PD 3.1 Single Port',
      Ports: '3x USB-C + 1x USB-A QC 3.0',
      Cable: 'Includes 2m 240W Braided USB-C Cable',
      Safety: 'ActiveShield 3.0 (3M temp checks/day)'
    },
    highlights: [
      'Live color OLED screen displays real-time wattage per port and charging temperature',
      'Charges a 16-inch laptop from 0% to 55% in just 28 minutes'
    ],
    description: 'Ultra-dense GaN III power delivery for minimalist travelers and clutter-free desks.',
    sold_count: 9200
  },

  // 3. Smart Home
  {
    slug: 'arm-echo-hub-smart-display-10',
    title: 'ARM HomeHub Max 10" HD Smart Display — Matter & Zigbee Hub, Smart Camera View, Room-Filling Speaker & Kitchen Assistant',
    subtitle: 'Control lights, thermostats, locks, and recipes from one sleek glass hub',
    brand: 'ARM SmartHome',
    category: 'Smart Home',
    subcategory: 'Smart Displays',
    price: 159.00,
    original_price: 219.00,
    rating: 4.7,
    stock: 52,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 68,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Retail Direct',
    image: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Fabric Finish', options: ['Charcoal Weave', 'Glacier Mist'] }],
    specs: {
      Screen: '10.1" Auto-Framing HD IPS Touchscreen',
      Protocols: 'Matter, Thread Border Router, Zigbee, Wi-Fi 6E',
      Privacy: 'Physical Camera Shutter + Hardware Mic Disconnect',
      Audio: '2x 1.0" Tweeters + 3.0" Neodymium Woofer'
    },
    highlights: [
      'Built-in Matter & Thread hub pairs smart bulbs, plugs, and locks in seconds without extra bridges',
      'Picture-in-picture doorbell feed automatically pops up when a package arrives',
      'Doubles as an ambient digital art & family photo frame when idle'
    ],
    description: 'The command center for your connected home with physical privacy controls and crisp room-filling sound.',
    sold_count: 7120
  },
  {
    slug: 'robosweep-s9-omni-robot-vacuum',
    title: 'RoboSweep S9 Omni AI Robot Vacuum & Mop — 10,000Pa Suction, Hot-Water Mop Washing & Auto-Empty Base Station',
    subtitle: '60 days of hands-free dust collection and obstacle avoidance',
    brand: 'RoboSweep',
    category: 'Smart Home',
    subcategory: 'Smart Cleaning',
    price: 599.00,
    original_price: 899.00,
    rating: 4.8,
    stock: 19,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 1,
    deal_claimed: 77,
    subscribe_save_eligible: 0,
    seller_name: 'RoboSweep Official',
    image: 'https://images.unsplash.com/photo-1589894404892-7310b92ea7a2?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1589894404892-7310b92ea7a2?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Pearl White', 'Matte Black'] }],
    specs: {
      Suction: '10,000Pa HyperForce',
      Navigation: '3D LiDAR + RGB AI Pet/Cable Recognition',
      'Dock Features': '60°C Hot Mop Wash + Warm Air Dry + 3L Dustbag',
      'Carpet Care': '12mm Auto Mop-Lift on Rugs'
    },
    highlights: [
      'AI RGB camera identifies and routes around charging cables, shoes, and pet toys',
      'Automatically lifts spinning mop pads 12mm the instant ultrasonic sensors detect carpet'
    ],
    description: 'Wake up to spotless hardwood and freshly vacuumed rugs every morning without lifting a finger.',
    sold_count: 2890
  },
  {
    slug: 'sentryguard-4k-wireless-doorbell-cam',
    title: 'SentryGuard Pro Dual-Cam Video Doorbell — 2K HDR Head-to-Toe + Dedicated Package Camera, Local Storage, No Monthly Fee',
    subtitle: 'Dual radar + PIR sensors eliminate false street alerts and watch every parcel',
    brand: 'SentryGuard',
    category: 'Smart Home',
    subcategory: 'Security',
    price: 129.00,
    original_price: 179.00,
    rating: 4.6,
    stock: 64,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'SentryGuard Security',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Power Mode', options: ['Battery / Hardwired Dual Mode', 'With Indoor Chime Hub'] }],
    specs: {
      Resolution: '2K HDR Front Cam + 1080p Downward Parcel Cam',
      Storage: '32GB Encrypted Local eMMC (Zero Subscription Required)',
      Battery: '6-Month Quick-Release Rechargeable Pack',
      Weatherproofing: 'IP65 (-20°C to 50°C)'
    },
    highlights: [
      'Dedicated downward-angled second camera eliminates porch blind spots where boxes sit',
      '32GB built-in encrypted storage stores months of clips locally with zero recurring fees'
    ],
    description: 'Know the moment an ARM Prime delivery lands on your mat and greet visitors from anywhere in the world.',
    sold_count: 4510
  },
  {
    slug: 'lumaglow-matter-smart-bulb-4pack',
    title: 'LumaGlow Matter Smart LED Light Bulbs (4-Pack) — 16 Million Colors + Warm-to-Cool Tunable White, 1100 Lumens, No Hub Required',
    subtitle: 'Circadian daylight automation + instant voice and app dimming',
    brand: 'LumaGlow',
    category: 'Smart Home',
    subcategory: 'Smart Lighting',
    price: 34.99,
    original_price: 49.99,
    rating: 4.7,
    stock: 210,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 1,
    seller_name: 'ARM Retail Direct',
    image: 'https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Pack Size', options: ['4-Pack (A19 E26)', '8-Pack Value Box'] }],
    specs: {
      Brightness: '1100 Lumens (75W Equivalent, uses 9.5W)',
      'Color Temp': '2000K Candlelight to 6500K Crisp Daylight + RGB',
      Protocol: 'Matter over Wi-Fi (Works with ARM HomeHub, Apple, Google)',
      Lifespan: '25,000 Hours'
    },
    highlights: [
      'CRI 93+ high color accuracy makes interior decor and skin tones look natural',
      'Circadian Rhythm mode shifts smoothly from energizing daylight to warm amber before bedtime'
    ],
    description: 'Upgrade any room in minutes with vibrant Matter-certified smart bulbs that work seamlessly across every smart home ecosystem.',
    sold_count: 14200
  },

  // 4. Gaming
  {
    slug: 'nexus-handheld-oled-gaming-pc',
    title: 'ARM DeckPro OLED Handheld Gaming Console — 7.4" 90Hz HDR OLED, 1TB NVMe, Hall-Effect Joysticks, Wi-Fi 6E & Carrying Case',
    subtitle: 'AAA console & PC library anywhere with drift-free magnetic sticks',
    brand: 'ARM Gaming',
    category: 'Gaming',
    subcategory: 'Consoles',
    price: 549.00,
    original_price: 649.00,
    rating: 4.9,
    stock: 23,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 71,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Gaming Direct',
    image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80',
    images: [
      'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=900&q=80'
    ],
    variants: [{ name: 'Storage', options: ['512GB Glossy OLED', '1TB Anti-Glare Etched OLED'] }],
    specs: {
      Display: '7.4" 1280x800 90Hz HDR OLED (1,000 nits)',
      Controls: 'Hall-Effect Thumbsticks, Capacitive Trackpads, 4 Back Paddles',
      Storage: '1TB M.2 2230 NVMe + UHS-I microSD Expansion',
      Battery: '50Wh (3–12 Hours Gameplay)'
    },
    highlights: [
      'Instant sleep-and-resume puts single-player campaigns on pause in a split second',
      'Anti-glare etched glass + bundled slim hardshell travel pouch'
    ],
    description: 'Take your entire gaming library from couch to flight without compromise on an ultra-vivid 90Hz HDR OLED screen.',
    sold_count: 6890
  },
  {
    slug: 'hyperglide-ultralight-wireless-gaming-mouse',
    title: 'HyperGlide Feather Pro 49g Wireless Esports Gaming Mouse — 30,000 DPI Optical Sensor, 4KHz Polling Dongle, Optical Switches',
    subtitle: 'Zero-hole magnesium-composite shell with 90-hour battery life',
    brand: 'HyperGlide',
    category: 'Gaming',
    subcategory: 'Peripherals',
    price: 99.00,
    original_price: 139.00,
    rating: 4.8,
    stock: 73,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'HyperGlide Esports',
    image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Stealth Black', 'Pure White', 'Volt Red'] }],
    specs: {
      Weight: '49 Grams (Solid Shell)',
      Sensor: 'FocusApex 30K (750 IPS / 70G)',
      'Polling Rate': 'True 4000Hz Wireless Receiver Included',
      Switches: 'Gen-3 Optical (90M Clicks, Zero Double-Click)'
    },
    highlights: [
      'Featherweight 49g balance eliminates wrist fatigue during marathon competitive sessions',
      'Virgin-grade 100% PTFE rounded skates glide effortlessly across cloth and glass pads'
    ],
    description: 'Built in collaboration with tournament pros for pixel-accurate tracking and sub-0.25ms wireless click latency.',
    sold_count: 5140
  },
  {
    slug: 'apexchair-ergonomic-mesh-gaming-office-chair',
    title: 'ApexErgo Titan Breathable Mesh Gaming & Executive Office Chair — 4D Armrests, Dynamic Lumbar Support & Retractable Footrest',
    subtitle: 'BIFMA-certified ergonomic posture support for 12-hour work & gaming sessions',
    brand: 'ApexErgo',
    category: 'Gaming',
    subcategory: 'Gaming Furniture',
    price: 329.00,
    original_price: 459.00,
    rating: 4.6,
    stock: 16,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ApexErgo Living',
    image: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Mesh Color', options: ['Onyx Black', 'Slate Gray'] }],
    specs: {
      Material: 'DuPont Elastomeric Breathable Mesh + Aluminum 5-Star Base',
      Adjustability: '4D Armrests, Seat Depth Slider, 135° Synchro-Tilt',
      'Weight Capacity': '150 kg (330 lbs)',
      Warranty: '5-Year Structural Warranty'
    },
    highlights: [
      'Self-adaptive dynamic lumbar cradle moves with your spine as you lean forward or recline',
      'High-tensile cooling mesh prevents heat buildup unlike peeling faux-leather racing chairs'
    ],
    description: 'All-day spinal alignment meets whisper-quiet polyurethane rollerblade casters safe for hardwood floors.',
    sold_count: 1930
  },
  {
    slug: 'dualsense-pro-hall-wireless-controller',
    title: 'VortexPad Elite Wireless Controller for PC, Console & Mobile — Hall-Effect Triggers, Mechanical Face Buttons & Charging Dock',
    subtitle: 'Includes magnetic desktop charging stand + 2.4GHz low-latency USB adapter',
    brand: 'HyperGlide',
    category: 'Gaming',
    subcategory: 'Accessories',
    price: 69.99,
    original_price: 89.99,
    rating: 4.8,
    stock: 94,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'HyperGlide Esports',
    image: 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Edition', options: ['Cosmic Black', 'Glacier White'] }],
    specs: {
      Joysticks: 'Zero-Deadzone Hall-Effect Magnetic Sensors',
      Triggers: 'Hardware Trigger-Stop Switch (Hair Trigger vs Full Analog)',
      Battery: '1200mAh with Auto-Wake Magnetic Dock'
    },
    highlights: [
      'Flip physical trigger locks on the fly to switch between racing throttle and instant FPS clicks',
      'Lift off the magnetic dock to auto-connect immediately—no pairing hassle'
    ],
    description: 'Precision microswitch tactile buttons and drift-proof sticks complete with a matching desktop charging dock.',
    sold_count: 3780
  },

  // 5. Home & Kitchen
  {
    slug: 'baristacraft-espresso-machine-grinder',
    title: 'BaristaCraft Pro Dual-Boiler Espresso Machine with Conical Burr Grinder — PID Temp Control, Commercial 58mm Portafilter & Steam Wand',
    subtitle: 'Cafe-quality microfoam lattes and rich crema in under 45 seconds',
    brand: 'BaristaCraft',
    category: 'Home & Kitchen',
    subcategory: 'Coffee & Espresso',
    price: 549.00,
    original_price: 749.00,
    rating: 4.8,
    stock: 21,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 84,
    subscribe_save_eligible: 0,
    seller_name: 'BaristaCraft Kitchen',
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Finish', options: ['Brushed Stainless Steel', 'Matte Black Truffle'] }],
    specs: {
      Grinder: '30-Setting Hardened Steel Conical Burr',
      Pressure: '15-Bar Italian ULKA Pump (9-Bar OPV Regulated)',
      Portafilter: '58mm Stainless Steel + Single/Double Baskets',
      'Water Tank': '2.5L Removable BPA-Free Reservoir'
    },
    highlights: [
      'Digital PID thermal controller holds water within ±0.5°C for balanced, never-bitter extraction',
      'Brew espresso and steam silky latte art microfoam simultaneously with dedicated thermoblock'
    ],
    description: 'Bring specialty third-wave coffee rituals home with fresh-ground precision and commercial 58mm ergonomics.',
    sold_count: 4620
  },
  {
    slug: 'aerocrisp-dual-zone-air-fryer-10qt',
    title: 'AeroCrisp XL 10-Quart Dual-Zone Smart Air Fryer & Convection Oven — SyncFinish Dual Baskets, Ceramic Non-Stick, Viewing Windows',
    subtitle: 'PFAS-free ceramic baskets cook main course & crispy sides ready at the exact same second',
    brand: 'AeroCrisp',
    category: 'Home & Kitchen',
    subcategory: 'Kitchen Appliances',
    price: 139.99,
    original_price: 199.99,
    rating: 4.8,
    stock: 57,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Retail Direct',
    image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Size', options: ['6-Quart Single Basket', '10-Quart Dual Zone'] }],
    specs: {
      Capacity: '10 Quarts (2x 5-Quart Independent Zones)',
      Functions: '8-in-1: Air Fry, Roast, Broil, Bake, Dehydrate, Reheat, Proof, Sync',
      Coating: '100% PTFE/PFOA-Free Diamond Ceramic Non-Stick',
      Cleaning: 'Dishwasher-Safe Baskets & Crisper Trays'
    },
    highlights: [
      'Illuminated double-pane glass windows let you check browning without losing heat',
      'SyncFinish automatically coordinates two different temperatures and cook times so dinner lands hot together'
    ],
    description: 'Roast a whole herb chicken on the left while air-frying golden garlic potatoes on the right with 85% less oil.',
    sold_count: 11300
  },
  {
    slug: 'purebreeze-hepa-smart-air-purifier',
    title: 'PureBreeze Pro H13 True HEPA Air Purifier for Large Rooms up to 1,800 Sq Ft — Laser PM2.5 Sensor, Pet Allergy & Odor Carbon Filter',
    subtitle: 'Whisper-quiet 21dB sleep mode + Subscribe & Save filter replacement eligible',
    brand: 'PureBreeze',
    category: 'Home & Kitchen',
    subcategory: 'Home Environment',
    price: 169.00,
    original_price: 229.00,
    rating: 4.7,
    stock: 44,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 1,
    seller_name: 'PureBreeze Wellness',
    image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Room Coverage', options: ['1,800 Sq Ft Tower', '900 Sq Ft Bedroom'] }],
    specs: {
      Filtration: '3-Stage Washable Pre-Filter + H13 Medical HEPA + Activated Carbon',
      'Particle Capture': '99.97% down to 0.1 Microns (Pollen, Smoke, Dander)',
      Noise: '21dB Sleep Mode — Energy Star Certified'
    },
    highlights: [
      'Real-time digital PM2.5 air quality ring adjusts fan speed automatically when cooking or during wildfire smoke',
      'Washable outer pre-filter extends core HEPA life up to 12 months'
    ],
    description: 'Breathe crisp mountain-clean air throughout open-plan living spaces and master bedrooms.',
    sold_count: 5840
  },
  {
    slug: 'artisan-roast-arabica-coffee-beans-2lb',
    title: 'Highland Reserve Organic Whole Bean Specialty Coffee (2 lb Bag) — Single-Origin Colombian Medium-Dark Roast, Chocolate & Caramel Notes',
    subtitle: 'Small-batch roasted weekly — Save 10% with ARM Subscribe & Save auto-delivery',
    brand: 'BaristaCraft',
    category: 'Home & Kitchen',
    subcategory: 'Grocery & Gourmet',
    price: 26.99,
    original_price: 32.99,
    rating: 4.9,
    stock: 300,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 1,
    seller_name: 'BaristaCraft Roastery',
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Roast Profile', options: ['Medium-Dark Espresso', 'Velvet Morning Medium', 'Swiss Water Decaf'] }],
    specs: {
      Origin: 'Huila, Colombia (1,750m Altitude)',
      Certification: 'USDA Organic & Rainforest Alliance Fair Trade',
      Weight: '907g (32 oz / 2 lbs Resealable Valve Bag)'
    },
    highlights: [
      'Nitrogen-flushed one-way degassing valve locks in freshly roasted crema and aroma',
      'Low-acidity velvet body ideal for espresso, pour-over, French press, and cold brew'
    ],
    description: 'Rich dark-cocoa sweetness balanced by toasted hazelnut and brown sugar notes, roasted in small batches.',
    sold_count: 19400
  },

  // 6. Fashion & Travel Gear
  {
    slug: 'nomadpack-30l-tech-travel-backpack',
    title: 'NomadPack Apex 30L Weatherproof Tech & Travel Backpack — Suspended 16" Laptop Vault, Clamshell Carry-On Opening, YKK AquaGuard Zippers',
    subtitle: 'Lifetime warranty + luggage pass-through for seamless airport sprints',
    brand: 'NomadPack',
    category: 'Fashion & Gear',
    subcategory: 'Backpacks & Luggage',
    price: 159.00,
    original_price: 199.00,
    rating: 4.9,
    stock: 38,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'NomadPack Official',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Ballistic Black', 'Olive Ranger', 'Navy Slate'] }],
    specs: {
      Volume: '26L Daily Expandable to 32L Weekend Travel',
      Fabric: '840D Recycled Ballistic Carbonate Nylon',
      'Laptop Fit': 'False-Bottom Padded Sleeve up to 16.2" Laptop + 13" Tablet',
      Weight: '1.31 kg'
    },
    highlights: [
      '180-degree lay-flat clamshell packing meets personal-item airline dimensions worldwide',
      'Hidden RFID-shielded passport pocket + magnetic quick-access sunglasses pouch'
    ],
    description: 'Designed for digital nomads and daily commuters who refuse to choose between sleek aesthetics and bombproof weather protection.',
    sold_count: 6150
  },
  {
    slug: 'chronovault-titanium-automatic-watch',
    title: 'ChronoVault Pathfinder Grade-5 Titanium Field Watch — Sapphire Crystal, Japanese Automatic Movement, 200m Water Resistance',
    subtitle: 'Includes quick-release titanium bracelet + olive FKM sport strap',
    brand: 'ChronoVault',
    category: 'Fashion & Gear',
    subcategory: 'Watches',
    price: 289.00,
    original_price: 379.00,
    rating: 4.8,
    stock: 15,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 0,
    is_deal: 1,
    deal_claimed: 64,
    subscribe_save_eligible: 0,
    seller_name: 'ChronoVault Horology',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Dial Color', options: ['Deep Emerald Sunburst', 'Matte Navy', 'Obsidian Black'] }],
    specs: {
      Case: '39mm Scratch-Hardened Grade-5 Titanium (10.8mm Thin)',
      Movement: '24-Jewel Automatic Mechanical (42-Hr Power Reserve)',
      Crystal: 'Flat AR-Coated Scratchproof Sapphire',
      Lume: 'Swiss Super-LumiNova BGW9'
    },
    highlights: [
      '40% lighter than stainless steel with hypoallergenic comfort on the wrist all day',
      'Screw-down crown provides 200m / 20 ATM swim and dive readiness'
    ],
    description: 'Heirloom mechanical craftsmanship engineered in ultra-lightweight hardened titanium.',
    sold_count: 1470
  },
  {
    slug: 'striderun-cloudknit-performance-sneakers',
    title: 'StrideRun CloudKnit Pro Everyday Running & Travel Shoes — Breathable Merino-Mesh Upper, Dual-Density Nitrogen Midsole',
    subtitle: 'Machine-washable comfort for 20,000-step city travel days & 10K runs',
    brand: 'StrideRun',
    category: 'Fashion & Gear',
    subcategory: 'Footwear',
    price: 118.00,
    original_price: 145.00,
    rating: 4.7,
    stock: 92,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'StrideRun Athletics',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80'],
    variants: [
      { name: 'Size (US)', options: ['8', '9', '10', '11', '12'] },
      { name: 'Color', options: ['Crimson Blaze', 'Triple Slate', 'Cloud White'] }
    ],
    specs: {
      Midsole: 'Supercritical Nitrogen-Infused EVA (8mm Drop)',
      Outsole: 'Continental All-Weather Wet-Grip Rubber',
      Weight: '242g (US Size 9)'
    },
    highlights: [
      'Seamless engineered 3D knit adapts to wide or narrow feet with zero break-in blisters',
      'Responsive energy return cushions joints on concrete sidewalks and airport terminals'
    ],
    description: 'Featherlight cushioning and clean street-to-gym versatility.',
    sold_count: 8300
  },

  // 7. Fitness & Wellness
  {
    slug: 'arm-pulsewatch-ultra-gps-smartwatch',
    title: 'ARM PulseWatch Ultra 2 GPS Fitness & Health Smartwatch — Sapphire Titanium, Dual-Band GPS, ECG, Sleep Recovery & 14-Day Battery',
    subtitle: 'Works seamlessly with iOS & Android with offline topographic trail maps',
    brand: 'ARM Wearable',
    category: 'Fitness & Wellness',
    subcategory: 'Wearables',
    price: 379.00,
    original_price: 449.00,
    rating: 4.8,
    stock: 31,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 79,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Mobile Official',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Band', options: ['Trail Loop Orange', 'Titanium Midnight Link', 'Ocean Fluoroelastomer'] }],
    specs: {
      Display: '1.5" 3,000-Nit Sapphire AMOLED',
      Sensors: 'BioTracker 6.0 (HRV, SpO2, Skin Temp, VO2 Max)',
      GPS: 'L1+L5 Dual-Frequency Multi-GNSS + Offline Maps',
      Battery: '14 Days Typical / 48 Hours Continuous Dual-Band GPS'
    },
    highlights: [
      'Morning Readiness Score synthesizes HRV, deep sleep, and training load with zero paywall subscription',
      '10 ATM dive-rated titanium bezel with built-in night-run LED safety flashlight'
    ],
    description: 'Train smarter, navigate mountain ridges offline, and forget nightly charging cables for two full weeks.',
    sold_count: 7450
  },
  {
    slug: 'therapulse-pro-percussion-massage-gun',
    title: 'TheraPulse Pro QuietGlide Deep Tissue Percussion Massage Gun — Brushless High-Torque Motor, Heated Titanium Head & Travel Case',
    subtitle: 'Heats to 48°C in 15 seconds to melt post-workout muscle soreness',
    brand: 'TheraPulse',
    category: 'Fitness & Wellness',
    subcategory: 'Recovery',
    price: 119.00,
    original_price: 179.00,
    rating: 4.7,
    stock: 66,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'TheraPulse Recovery',
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Finish', options: ['Slate Matte', 'Emerald Pro'] }],
    specs: {
      Amplitude: '14mm True Deep-Tissue Stroke (55 lbs Stall Force)',
      Noise: '38dB QuietGlide Brushless Motor',
      Attachments: '6 Heads Including Heated Titanium Flat Head',
      Charging: 'USB-C Fast Charge (6-Hour Runtime)'
    },
    highlights: [
      'Smart pressure ring lights up to prevent excessive joint pressure while targeting knots',
      'Active heated titanium attachment boosts circulation 2x faster than standard foam attachments'
    ],
    description: 'Physical-therapist-grade percussion therapy whisper-quiet enough to use while watching late-night TV.',
    sold_count: 4230
  },
  {
    slug: 'purewhey-isolate-protein-chocolate-2lb',
    title: 'VitalCore 100% Grass-Fed Whey Protein Isolate (30 Servings) — Cold-Filtered Dutch Cocoa, 27g Protein, Zero Added Sugar, Third-Party Tested',
    subtitle: 'Instant mixability + 10% savings with ARM Subscribe & Save monthly refill',
    brand: 'VitalCore',
    category: 'Fitness & Wellness',
    subcategory: 'Nutrition',
    price: 39.99,
    original_price: 47.99,
    rating: 4.8,
    stock: 195,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 1,
    seller_name: 'VitalCore Labs',
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Flavor', options: ['Dutch Dark Cocoa', 'Madagascar Vanilla Bean', 'Unflavored Pure'] }],
    specs: {
      'Protein Per Scoop': '27g Micro-Filtered Whey Isolate (6.2g BCAAs)',
      Calories: '120 kcal | <0.5g Lactose | Gluten-Free',
      Certification: 'NSF Certified for Sport'
    },
    highlights: [
      'Only 5 clean ingredients—no artificial gums, dyes, or chalky aftertaste',
      'Dissolves smoothly in cold water or oatmeal with just a spoon'
    ],
    description: 'Ultra-pure post-training muscle recovery backed by transparent batch lab testing.',
    sold_count: 15800
  },

  // 8. Tech Books & Learning
  {
    slug: 'designing-distributed-ai-systems-hardcover',
    title: 'Designing High-Scale Distributed & AI Systems (2026 Collector Hardcover) — Microservices, Edge Inference, Storage Engines & Resilience',
    subtitle: '#1 Best Seller in System Architecture & Cloud Engineering',
    brand: 'Apex Press',
    category: 'Books & Media',
    subcategory: 'Engineering Books',
    price: 44.00,
    original_price: 59.99,
    rating: 4.9,
    stock: 120,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Books Direct',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Format', options: ['Hardcover + Digital PDF', 'Paperback Edition'] }],
    specs: {
      Pages: '624 Full-Color Illustrated Pages',
      Publisher: 'Apex Engineering Press (3rd Edition)',
      ISBN: '978-1-99842-206-4',
      Binding: 'Smyth-Sewn Lay-Flat Hardcover'
    },
    highlights: [
      'Over 210 full-color architectural diagrams dissecting real-world global e-commerce and LLM clusters',
      'Smyth-sewn binding lies completely flat beside your keyboard while studying'
    ],
    description: 'The definitive field manual for principal engineers building planet-scale low-latency web platforms and AI pipelines.',
    sold_count: 12700
  },
  {
    slug: 'arm-architecture-silicon-handbook',
    title: 'Modern ARMv9 Architecture & Systems Programming — SIMD Vectorization, Memory Models, Kernel Optimization & NPU Acceleration',
    subtitle: 'Essential reference for low-level systems, mobile, and server silicon engineers',
    brand: 'Apex Press',
    category: 'Books & Media',
    subcategory: 'Engineering Books',
    price: 48.50,
    original_price: 62.00,
    rating: 4.8,
    stock: 78,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Books Direct',
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Format', options: ['Hardcover', 'Paperback'] }],
    specs: {
      Pages: '548 Pages',
      Level: 'Intermediate to Principal Systems Engineer',
      Companion: 'Includes GitHub Benchmark Suite Repository'
    },
    highlights: [
      'Hands-on C/Rust intrinsics benchmarks for SVE2 and matrix extensions',
      'Clear mental models for weak memory ordering, lock-free queues, and cache coherency'
    ],
    description: 'Unlock every ounce of instructions-per-watt from modern ARM laptop, mobile, and cloud server silicon.',
    sold_count: 3420
  },
  {
    slug: 'product-design-conversion-mastery',
    title: 'Frictionless: The Psychology & Design Systems Behind High-Conversion Digital Products (Illustrated Hardcover)',
    subtitle: 'Design tokens, WCAG accessibility, checkout psychology & typography craft',
    brand: 'Studio Guild',
    category: 'Books & Media',
    subcategory: 'Design & UX',
    price: 36.00,
    original_price: 49.00,
    rating: 4.9,
    stock: 90,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 0,
    is_deal: 1,
    deal_claimed: 58,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Books Direct',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Format', options: ['Collector Hardcover'] }],
    specs: {
      Pages: '384 Heavy Matte Art Paper Pages',
      Publisher: 'Studio Guild Editions'
    },
    highlights: [
      'Before-and-after teardowns of 45 real-world e-commerce checkouts, dashboards, and mobile apps',
      'Practical W3C three-layer token blueprints ready to adapt for any engineering team'
    ],
    description: 'A museum-quality hardcover manual bridging UX research, accessibility engineering, and commercial conversion.',
    sold_count: 5110
  },

  // 9. Original Real-World Flagships & Official Retail Pricing
  {
    slug: 'apple-macbook-pro-14-m4-pro',
    title: 'Apple MacBook Pro 14-inch Laptop with M4 Pro Chip — 12-Core CPU, 16-Core GPU, 24GB Unified Memory, 512GB SSD, Liquid Retina XDR Display',
    subtitle: 'Built for Apple Intelligence with up to 22 hours of battery life and Thunderbolt 5 connectivity',
    brand: 'Apple',
    category: 'Computers & Silicon',
    subcategory: 'Laptops',
    price: 1999.00,
    original_price: 1999.00,
    rating: 4.9,
    stock: 22,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Apple Authorized Store',
    image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=900&q=80'],
    variants: [
      { name: 'Finish', options: ['Space Black', 'Silver'] },
      { name: 'Configuration', options: ['24GB / 512GB SSD', '48GB / 1TB SSD'] }
    ],
    specs: {
      Chip: 'Apple M4 Pro (12-Core CPU, 16-Core GPU, 16-Core Neural Engine)',
      Memory: '24GB Unified Memory',
      Storage: '512GB PCIe NVMe SSD',
      Display: '14.2" Liquid Retina XDR (3024x1964, ProMotion 120Hz, 1600 nits Peak HDR)',
      Ports: '3x Thunderbolt 5, HDMI, SDXC Slot, MagSafe 3'
    },
    highlights: [
      'Pro-class M4 Pro silicon powers 8K ProRes editing and large local codebases effortlessly',
      '14.2-inch Liquid Retina XDR display delivers 1,000,000:1 contrast ratio and studio reference modes',
      '12MP Center Stage camera, studio-quality three-mic array, and six-speaker Spatial Audio'
    ],
    description: 'The 14-inch MacBook Pro with M4 Pro combines extraordinary single-thread and multi-core workstation power with silent efficiency and all-day battery life.',
    sold_count: 34200
  },
  {
    slug: 'apple-macbook-air-13-m4',
    title: 'Apple MacBook Air 13-inch Laptop with M4 Chip — 16GB Unified Memory, 256GB SSD, Liquid Retina Display, Fanless All-Aluminum Enclosure',
    subtitle: 'Original retail $999 — 18 hours battery life in a 0.44-inch ultra-portable frame',
    brand: 'Apple',
    category: 'Computers & Silicon',
    subcategory: 'Laptops',
    price: 999.00,
    original_price: 999.00,
    rating: 4.9,
    stock: 46,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Apple Authorized Store',
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=900&q=80'],
    variants: [
      { name: 'Finish', options: ['Sky Blue', 'Midnight', 'Starlight', 'Silver'] },
      { name: 'Storage', options: ['16GB / 256GB SSD', '16GB / 512GB SSD'] }
    ],
    specs: {
      Chip: 'Apple M4 (10-Core CPU, 8-Core GPU, 16-Core Neural Engine)',
      Memory: '16GB Unified Memory',
      Storage: '256GB SSD',
      Display: '13.6" Liquid Retina LED (2560x1664, 500 nits, P3 Wide Color)',
      Weight: '1.24 kg (2.7 lbs)'
    },
    highlights: [
      'Silent fanless aluminum design weighs just 2.7 pounds for effortless campus and travel carry',
      'Supports up to two 6K external displays even with the laptop lid open',
      'MagSafe 3 charging, two Thunderbolt 4 ports, Wi-Fi 6E, and Backlit Magic Keyboard with Touch ID'
    ],
    description: 'Supercharged by the M4 chip and starting with 16GB of unified memory standard, the 13-inch MacBook Air delivers speed and portability at its official $999 launch price.',
    sold_count: 41500
  },
  {
    slug: 'apple-mac-mini-m4',
    title: 'Apple Mac mini Desktop Computer with M4 Chip — 16GB Unified Memory, 256GB SSD, Front USB-C & Rear Thunderbolt 4, Gigabit Ethernet',
    subtitle: 'Redesigned 5x5-inch pro desktop footprint starting at $599 official MSRP',
    brand: 'Apple',
    category: 'Computers & Silicon',
    subcategory: 'Desktops',
    price: 599.00,
    original_price: 599.00,
    rating: 4.8,
    stock: 38,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Apple Authorized Store',
    image: 'https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Configuration', options: ['16GB / 256GB SSD', '24GB / 512GB SSD'] }],
    specs: {
      Chip: 'Apple M4 (10-Core CPU, 10-Core GPU)',
      Memory: '16GB Unified Memory',
      Storage: '256GB NVMe SSD',
      Dimensions: '5.0 x 5.0 x 2.0 inches (0.67 kg)',
      Connectivity: '3x Thunderbolt 4, 2x Front USB-C, HDMI, Gigabit Ethernet'
    },
    highlights: [
      'Tiny 5-by-5-inch thermal-channeled aluminum chassis leaves your desk clean and uncluttered',
      'Front-facing dual USB-C ports and high-impedance headphone jack for instant desk access',
      'Runs macOS workflows, Xcode builds, and 4K timelines near-silently'
    ],
    description: 'Compact desktop compute reimagined from the silicon out, packing desktop-class M4 performance into an impossibly small footprint.',
    sold_count: 22800
  },
  {
    slug: 'apple-ipad-pro-13-m4',
    title: 'Apple iPad Pro 13-inch (M4) — Ultra Retina XDR Tandem OLED Display, 256GB Storage, Wi-Fi 6E, 5.1mm Ultra-Thin Aluminum Body',
    subtitle: 'Flagship dual-layer Tandem OLED tablet studio canvas with Face ID',
    brand: 'Apple',
    category: 'Computers & Silicon',
    subcategory: 'Tablets',
    price: 1299.00,
    original_price: 1299.00,
    rating: 4.9,
    stock: 25,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Apple Authorized Store',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80'],
    variants: [
      { name: 'Finish', options: ['Space Black', 'Silver'] },
      { name: 'Storage', options: ['256GB Wi-Fi', '512GB Wi-Fi'] }
    ],
    specs: {
      Chip: 'Apple M4 (9-Core CPU, 10-Core GPU)',
      Display: '13.0" Ultra Retina XDR Tandem OLED (2752x2064, 10–120Hz ProMotion)',
      Thickness: '5.1 mm Ultra-Thin Enclosure',
      Connectivity: 'Thunderbolt / USB 4, Wi-Fi 6E, Bluetooth 5.3'
    },
    highlights: [
      'Breakthrough Tandem OLED achieves 1000 nits full-screen brightness and 1600 nits HDR peaks',
      'Landscape 12MP Ultra Wide front camera with TrueDepth Face ID',
      'Compatible with Apple Pencil Pro and aluminum-palm-rest Magic Keyboard'
    ],
    description: 'At just 5.1mm thin, the 13-inch iPad Pro with M4 delivers reference-grade Tandem OLED color accuracy and desktop-class creative speed.',
    sold_count: 18400
  },
  {
    slug: 'logitech-mx-master-3s-wireless-mouse',
    title: 'Logitech MX Master 3S Performance Wireless Mouse — 8K DPI Track-on-Glass Darkfield Sensor, Quiet Clicks, MagSpeed Electromagnetic Wheel',
    subtitle: 'The industry standard ergonomic productivity mouse with multi-device Flow',
    brand: 'Logitech',
    category: 'Computers & Silicon',
    subcategory: 'Accessories',
    price: 99.99,
    original_price: 99.99,
    rating: 4.8,
    stock: 95,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Logitech Official Store',
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Graphite', 'Pale Gray', 'Black'] }],
    specs: {
      Sensor: '8000 DPI Darkfield High-Precision (Works on Glass)',
      Scroll: 'MagSpeed Electromagnetic (1,000 Lines/Sec)',
      Battery: 'Up to 70 Days on Full USB-C Charge',
      Connectivity: 'Bluetooth Low Energy + Logi Bolt USB Receiver (Up to 3 Devices)'
    },
    highlights: [
      '90% quieter tactile clicks keep late-night coding and shared studios distraction-free',
      'Machined steel MagSpeed wheel shifts seamlessly from ratchet precision to free-spin glide',
      'Dedicated horizontal thumb wheel speeds up video timelines and wide spreadsheets'
    ],
    description: 'Sculpted ergonomic silhouette engineered for multi-monitor engineers, editors, and analysts who live in their workflows.',
    sold_count: 38900
  },
  {
    slug: 'apple-iphone-16-pro-256gb',
    title: 'Apple iPhone 16 Pro (256GB, Unlocked) — Grade-5 Titanium Frame, A18 Pro Chip, 6.3" Super Retina XDR 120Hz, 4K120 Dolby Vision Camera',
    subtitle: 'Factory unlocked flagship smartphone with Camera Control & 5x Tetraprism Telephoto',
    brand: 'Apple',
    category: 'Electronics & Audio',
    subcategory: 'Smartphones',
    price: 1099.00,
    original_price: 1099.00,
    rating: 4.9,
    stock: 34,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Apple Authorized Store',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80'],
    variants: [
      { name: 'Finish', options: ['Desert Titanium', 'Natural Titanium', 'Black Titanium', 'White Titanium'] },
      { name: 'Capacity', options: ['256GB', '512GB'] }
    ],
    specs: {
      Chip: 'A18 Pro (6-Core CPU, 6-Core GPU, 16-Core Neural Engine)',
      Display: '6.3" Super Retina XDR OLED (120Hz ProMotion, Always-On)',
      Camera: '48MP Fusion + 48MP Ultra Wide + 12MP 5x Optical Telephoto',
      Build: 'Grade-5 Titanium + Ceramic Shield Front (USB-C 10Gbps)'
    },
    highlights: [
      'Dedicated capacitive Camera Control gives instant tactile exposure, depth, and zoom dialing',
      'Pro cinema capture shoots 4K at 120 fps Dolby Vision HDR directly to external USB-C SSDs',
      'Four studio-quality mics with Audio Mix isolate dialogue cleanly on location'
    ],
    description: 'Precision Grade-5 titanium craftsmanship paired with A18 Pro compute power and 5x optical telephoto optics.',
    sold_count: 46200
  },
  {
    slug: 'samsung-galaxy-s25-ultra-256gb',
    title: 'Samsung Galaxy S25 Ultra (256GB, Unlocked) — Snapdragon 8 Elite, 6.9" QHD+ Dynamic AMOLED 2X, 200MP Pro Camera & Built-In S Pen',
    subtitle: 'Official flagship retail edition with Titanium armor frame and Gorilla Armor 2 glass',
    brand: 'Samsung',
    category: 'Electronics & Audio',
    subcategory: 'Smartphones',
    price: 1299.99,
    original_price: 1299.99,
    rating: 4.8,
    stock: 29,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Samsung Direct Store',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Titanium Black', 'Titanium Silverblue', 'Titanium Gray'] }],
    specs: {
      Processor: 'Snapdragon 8 Elite for Galaxy (3nm)',
      Display: '6.9" QHD+ 120Hz Anti-Reflective AMOLED (2600 nits)',
      Cameras: '200MP Wide + 50MP Ultra Wide + 50MP 5x Telephoto + 10MP 3x',
      Battery: '5000 mAh with 45W Super Fast Charging + Integrated S Pen'
    },
    highlights: [
      'Anti-reflective Corning Gorilla Armor 2 glass eliminates outdoor glare by up to 75%',
      'Integrated low-latency S Pen lets you annotate PDFs, sketch wireframes, and edit frames',
      'On-device Galaxy AI audio eraser, Live Translate, and ProVisual RAW engine'
    ],
    description: 'Samsung’s most capable Android flagship engineered with a flat 6.9-inch anti-reflective canvas and 200MP multi-focal optics.',
    sold_count: 31800
  },
  {
    slug: 'sony-wh-1000xm5-anc-headphones',
    title: 'Sony WH-1000XM5 Wireless Industry-Leading Noise Cancelling Over-Ear Headphones — 8 Microphones, 30-Hr Battery, Multipoint Bluetooth',
    subtitle: 'Original $399.99 MSRP — Limited Flash Allocation at $348.00',
    brand: 'Sony',
    category: 'Electronics & Audio',
    subcategory: 'Headphones',
    price: 348.00,
    original_price: 399.99,
    rating: 4.8,
    stock: 44,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 84,
    subscribe_save_eligible: 0,
    seller_name: 'Sony Electronics Official',
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Black', 'Platinum Silver', 'Midnight Blue'] }],
    specs: {
      Drivers: '30mm Precision-Engineered Carbon Fiber Composite',
      Processors: 'Integrated Processor V1 + HD Noise Cancelling QN1',
      Codecs: 'LDAC Hi-Res Wireless, AAC, SBC',
      Battery: 'Up to 30 Hours ANC On (3 Min USB-PD Charge = 3 Hours)'
    },
    highlights: [
      'Eight microphones and Auto NC Optimizer automatically tune noise cancellation to cabin altitude and movement',
      'Four beamforming microphones with AI wind-noise reduction keep calls crystal clear outdoors',
      'Lightweight soft-fit leatherette headband weighs just 250g for transcontinental flights'
    ],
    description: 'Benchmark active noise cancellation powered by two dedicated Sony processors and eight acoustic sensors.',
    sold_count: 36400
  },
  {
    slug: 'apple-airpods-pro-2-usb-c',
    title: 'Apple AirPods Pro (2nd Generation) Wireless Earbuds with USB-C MagSafe Charging Case — H2 Chip, Active Noise Cancellation, Hearing Health',
    subtitle: 'Original retail $249 — Adaptive Audio, Precision Finding & IP54 dust/sweat resistance',
    brand: 'Apple',
    category: 'Electronics & Audio',
    subcategory: 'Headphones',
    price: 249.00,
    original_price: 249.00,
    rating: 4.9,
    stock: 110,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Apple Authorized Store',
    image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Edition', options: ['USB-C MagSafe Case'] }],
    specs: {
      Chip: 'Apple H2 Headphone Chip + U1 Precision Finding Case',
      Battery: '6 Hrs Listening (30 Hrs Total with Case)',
      Durability: 'IP54 Dust, Sweat & Water Resistant (Earbuds & Case)',
      'Ear Tips': '4 Silicone Sizes Included (XS, S, M, L)'
    },
    highlights: [
      'Up to 2x more Active Noise Cancellation than first-generation AirPods Pro',
      'Adaptive Transparency & Conversation Awareness automatically lower media volume when speaking',
      'Precision Finding U1 MagSafe case features USB-C, lanyard loop, and built-in locator speaker'
    ],
    description: 'Pocket-sized studio acoustics powered by the Apple H2 chip with adaptive environmental noise control.',
    sold_count: 52100
  },
  {
    slug: 'bose-quietcomfort-ultra-headphones',
    title: 'Bose QuietComfort Ultra Wireless Noise Cancelling Headphones — Immersive Spatial Audio, CustomTune Calibration, 24-Hr Battery',
    subtitle: 'Flagship acoustic comfort and CustomTune ear-canal sound calibration',
    brand: 'Bose',
    category: 'Electronics & Audio',
    subcategory: 'Headphones',
    price: 429.00,
    original_price: 429.00,
    rating: 4.7,
    stock: 27,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Bose Official Store',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Black', 'White Smoke', 'Sandstone'] }],
    specs: {
      Audio: 'Bose Immersive Audio + Snapdragon Sound aptX Adaptive',
      Modes: 'Quiet Mode, Aware Mode with ActiveSense, Immersion Mode',
      Battery: 'Up to 24 Hours (18 Hours with Immersive Audio)',
      Weight: '254 g with Plush Protein-Leather Cushions'
    },
    highlights: [
      'CustomTune technology analyzes each ear’s unique acoustic geometry on power-up',
      'Folds flat inside a slim zippered travel case with included 2.5mm-to-3.5mm audio cable',
      'Physical multi-function button plus capacitive touch volume slider for effortless control'
    ],
    description: 'Engineered by Bose for total quiet and plush long-haul listening comfort.',
    sold_count: 19200
  },
  {
    slug: 'sony-alpha-a7-iv-mirrorless-camera',
    title: 'Sony Alpha a7 IV 33MP Full-Frame Mirrorless Interchangeable Lens Camera (Body Only) — 4K60p 10-bit 4:2:2, Real-Time Eye AF',
    subtitle: 'Hybrid photo and cinema full-frame benchmark at $2,498 official body retail',
    brand: 'Sony',
    category: 'Electronics & Audio',
    subcategory: 'Cameras',
    price: 2498.00,
    original_price: 2498.00,
    rating: 4.9,
    stock: 14,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Sony Electronics Official',
    image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Configuration', options: ['Body Only (ILCE-7M4)', 'With FE 28-70mm Kit Lens'] }],
    specs: {
      Sensor: '33MP Full-Frame Exmor R BSI CMOS + BIONZ XR',
      Video: '4K60p 10-bit 4:2:2 Internal, S-Cinetone & S-Log3',
      Autofocus: '759 Phase-Detection Points, Human/Animal/Bird Real-Time Eye AF',
      Slots: 'Dual Slots (CFexpress Type A / UHS-II SD)'
    },
    highlights: [
      '7K oversampled 4K30p delivers razor-sharp full-frame cinema footage with 15 stops of dynamic range',
      '5-axis in-body image stabilization (5.5 stops) + dedicated Photo/Video/S&Q physical dial',
      'Full-size Type-A HDMI port and UVC USB-C 4K live streaming without a capture card'
    ],
    description: 'Built for hybrid cinematographers and editorial photographers demanding uncompromised 33MP stills and 10-bit video.',
    sold_count: 11400
  },
  {
    slug: 'sony-playstation-5-slim-console',
    title: 'Sony PlayStation 5 Console (Slim Disc Edition, 1TB SSD) — 4K 120Hz Ray Tracing, DualSense Haptic Controller, Ultra HD Blu-ray Drive',
    subtitle: 'Official $499.99 retail console package with 1TB custom NVMe SSD',
    brand: 'Sony PlayStation',
    category: 'Gaming',
    subcategory: 'Consoles',
    price: 499.99,
    original_price: 499.99,
    rating: 4.9,
    stock: 42,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'PlayStation Direct',
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Edition', options: ['Disc Edition (1TB)', 'Digital Edition (1TB)'] }],
    specs: {
      Architecture: 'Custom 8-Core AMD Zen 2 + RDNA 2 GPU (10.28 TFLOPS)',
      Storage: '1TB Ultra-High-Speed Custom NVMe SSD (5.5 GB/s)',
      Output: 'Up to 4K 120Hz HDR via HDMI 2.1, Tempest 3D AudioTech',
      Included: 'PS5 Slim Console, DualSense Wireless Controller, HDMI 2.1 Cable'
    },
    highlights: [
      'Near-instant load times eliminate transition screens across PS5 exclusives',
      'Includes DualSense wireless controller with adaptive resistance triggers and tactile haptics',
      '30% smaller volume with detachable Ultra HD Blu-ray disc drive and expandable M.2 bay'
    ],
    description: 'Experience lightning-fast SSD loading, hardware ray tracing, and Tempest 3D audio on a sleeker chassis.',
    sold_count: 44800
  },
  {
    slug: 'nintendo-switch-oled-model',
    title: 'Nintendo Switch OLED Model Console (White Joy-Con Set) — 7-Inch Vibrant OLED Screen, Wide Adjustable Stand, 64GB Storage & Wired LAN Dock',
    subtitle: 'Original $349.99 retail edition for living room TV play and vibrant handheld gaming',
    brand: 'Nintendo',
    category: 'Gaming',
    subcategory: 'Consoles',
    price: 349.99,
    original_price: 349.99,
    rating: 4.9,
    stock: 56,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Nintendo Official Store',
    image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['White Joy-Con', 'Neon Red / Neon Blue'] }],
    specs: {
      Display: '7.0" Vivid Multi-Touch OLED (1280x720 Handheld / 1080p TV)',
      Storage: '64GB Internal + microSDXC Slot',
      Audio: 'Enhanced Onboard Stereo Speakers',
      Battery: '4.5 to 9 Hours Portable Play'
    },
    highlights: [
      'Vibrant 7-inch OLED screen renders deep blacks and rich colors wherever you travel',
      'Sturdy wide adjustable kickstand holds any tabletop angle comfortably for co-op play',
      'Included dock adds a built-in wired Ethernet port for stable online multiplayer'
    ],
    description: 'Three play modes—TV, tabletop, and handheld—elevated by a crisp 7-inch OLED display.',
    sold_count: 39100
  },
  {
    slug: 'valve-steam-deck-oled-512gb',
    title: 'Valve Steam Deck OLED 512GB Handheld Gaming PC — 7.4" HDR 90Hz OLED Display, Wi-Fi 6E, 50Whr Battery, 6nm AMD APU & Carrying Case',
    subtitle: 'Official $549 desktop-grade Steam library portable with 90Hz HDR OLED',
    brand: 'Valve',
    category: 'Gaming',
    subcategory: 'Consoles',
    price: 549.00,
    original_price: 549.00,
    rating: 4.9,
    stock: 21,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Valve Hardware Direct',
    image: 'https://images.unsplash.com/photo-1640955014216-75201056c829?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1640955014216-75201056c829?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Storage', options: ['512GB NVMe Glossy', '1TB NVMe Anti-Glare'] }],
    specs: {
      APU: '6nm AMD Zen 2 + 8 RDNA 2 CUs (16GB LPDDR5)',
      Display: '7.4" HDR OLED (1280x800, 90Hz, 1000 nits Peak)',
      Battery: '50Whr (3 to 12 Hours Gameplay)',
      Wireless: 'Tri-Band Wi-Fi 6E + Dedicated Bluetooth 5.3 Antenna'
    },
    highlights: [
      '1000-nit HDR OLED screen brings vivid contrast and smooth 90Hz responsiveness to AAA PC games',
      'Dual haptic trackpads, gyro aiming, and four rear grip paddles make mouse-driven strategies effortless',
      'Runs cooler and lasts 30–50% longer per charge than original LCD models'
    ],
    description: 'Take your entire Steam PC library on flights and couches with a breathtaking 90Hz HDR OLED display.',
    sold_count: 24600
  },
  {
    slug: 'breville-barista-express-bes870xl',
    title: 'Breville Barista Express Espresso Machine (BES870XL, Brushed Stainless Steel) — Integrated Conical Burr Grinder, PID Temp Control & Steam Wand',
    subtitle: 'Original $749.95 MSRP — Special Price $699.95 with integrated precision burr mill',
    brand: 'Breville',
    category: 'Home & Kitchen',
    subcategory: 'Coffee & Espresso',
    price: 699.95,
    original_price: 749.95,
    rating: 4.8,
    stock: 31,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 1,
    deal_claimed: 71,
    subscribe_save_eligible: 0,
    seller_name: 'Breville Official Store',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Finish', options: ['Brushed Stainless Steel', 'Black Sesame', 'Sea Salt'] }],
    specs: {
      Grinder: 'Integrated Stainless Steel Conical Burr Grinder (16 Settings)',
      Heating: '1600W Thermocoil with Digital PID Temperature Control',
      Portafilter: '54mm Stainless Steel + Pressure Gauge',
      Reservoir: '67 fl oz Removable Top-Fill Tank'
    },
    highlights: [
      'Grind fresh beans directly into the 54mm portafilter and extract third-wave espresso in under a minute',
      'Low-pressure pre-infusion blooms grounds evenly before building 9-bar extraction pressure',
      '360-degree commercial-style steam wand hand-textures silky microfoam for latte art'
    ],
    description: 'The world’s most loved all-in-one bean-to-espresso machine for crafting café-caliber lattes and flat whites at home.',
    sold_count: 29300
  },
  {
    slug: 'dyson-v15-detect-cordless-vacuum',
    title: 'Dyson V15 Detect Plus Cordless Stick Vacuum — Fluffy Optic Laser Head, Piezo Dust Particle Counter, LCD Screen & 60-Min Runtime',
    subtitle: 'Official $749.99 retail model engineered to illuminate microscopic floor dust',
    brand: 'Dyson',
    category: 'Home & Kitchen',
    subcategory: 'Home Environment',
    price: 749.99,
    original_price: 749.99,
    rating: 4.8,
    stock: 19,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Dyson Official Store',
    image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Edition', options: ['V15 Detect Plus (Yellow/Nickel)'] }],
    specs: {
      Suction: '240 AW Hyperdymium Motor (125,000 RPM)',
      Filtration: 'Whole-Machine HEPA Captures 99.99% Down to 0.3 Microns',
      Runtime: 'Up to 60 Minutes (Auto Mode)',
      Bin: '0.2-Gallon Point-and-Shoot Hygienic Empty'
    },
    highlights: [
      'Precisely angled green illumination blade reveals invisible fine dust on hardwood and tile',
      'Acoustic piezo sensor continuously counts particles and ramps suction power automatically',
      'Digital Motorbar cleaner head anti-tangles long hair cleanly from thick carpets'
    ],
    description: 'Intelligent cord-free deep cleaning with scientific particle proof displayed live on the rear LCD.',
    sold_count: 21500
  },
  {
    slug: 'kitchenaid-artisan-5qt-stand-mixer',
    title: 'KitchenAid Artisan Series 5-Quart Tilt-Head Stand Mixer (KSM150PS) — 10-Speed Metal Gear Drive, Stainless Bowl & 3 Coated Attachments',
    subtitle: 'Iconic culinary workhorse at $449.99 MSRP with Power Hub for 10+ attachments',
    brand: 'KitchenAid',
    category: 'Home & Kitchen',
    subcategory: 'Kitchen Appliances',
    price: 449.99,
    original_price: 449.99,
    rating: 4.9,
    stock: 36,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'KitchenAid Official',
    image: 'https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Empire Red', 'Onyx Black', 'Matte Feather Pink', 'Silver'] }],
    specs: {
      Capacity: '5-Quart Brushed Stainless Steel Bowl (9 Dozen Cookies)',
      Action: '59-Point Planetary Mixing Motion',
      Speeds: '10 Optimized All-Metal Gear Speeds',
      Included: 'Flat Beater, Dough Hook, 6-Wire Whip, Pouring Shield'
    },
    highlights: [
      'Die-cast zinc construction stays planted while kneading dense artisan sourdough or brioche',
      'Tilt-head locking mechanism simplifies scraping bowls and swapping stainless attachments',
      'Front Power Hub fits pasta rollers, meat grinders, ice cream makers, and grain mills'
    ],
    description: 'Heirloom countertop craftsmanship built to last generations of baking, whisking, and pasta making.',
    sold_count: 27400
  },
  {
    slug: 'philips-hue-starter-kit-4pack',
    title: 'Philips Hue White and Color Ambiance Smart Bulb Starter Kit (4-Pack A19 E26 1100lm + Hue Bridge) — Matter, Alexa, HomeKit & Google Home',
    subtitle: 'Official $199.99 starter bundle with 16 million architectural lighting scenes',
    brand: 'Philips Hue',
    category: 'Smart Home',
    subcategory: 'Smart Lighting',
    price: 199.99,
    original_price: 199.99,
    rating: 4.8,
    stock: 64,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Philips Hue Official',
    image: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Kit Size', options: ['4x 1100lm Color Bulbs + Bridge'] }],
    specs: {
      Brightness: '1100 Lumens (75W Equivalent, 2000K–6500K + 16M Colors)',
      Socket: 'Standard E26 A19 Base',
      Hub: 'Philips Hue Bridge Included (Supports up to 50 Lights)',
      Ecosystems: 'Matter, Apple HomeKit, Alexa, Google Assistant, Hue Sync'
    },
    highlights: [
      'True 1% deep dimming without flicker and rich CRI architectural color rendering',
      'Hue Bridge unlocks ultra-fast mesh response, out-of-home control, and screen/music sync',
      'Circadian sunrise wake-up and automated geofenced arrival scenes'
    ],
    description: 'Transform living spaces from energizing studio daylight to warm gallery candlelight instantaneously.',
    sold_count: 17900
  },
  {
    slug: 'nike-air-force-1-07-white',
    title: "Nike Air Force 1 '07 Men's Shoes (Triple White Full-Grain Leather) — Encapsulated Air-Sole Cushioning & Non-Marking Pivot Outsole",
    subtitle: 'Timeless basketball-heritage leather sneaker at $115.00 official MSRP',
    brand: 'Nike',
    category: 'Fashion & Gear',
    subcategory: 'Footwear',
    price: 115.00,
    original_price: 115.00,
    rating: 4.8,
    stock: 120,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 0,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Nike Authorized Retail',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80'],
    variants: [
      { name: 'Size (US)', options: ['8', '9', '10', '10.5', '11', '12'] },
      { name: 'Colorway', options: ['White / White', 'Black / Black'] }
    ],
    specs: {
      Upper: 'Crisp Stitched Full-Grain Leather Overlays',
      Cushioning: 'Nike Air Encapsulated Foam Midsole',
      Outsole: 'Heritage Rubber Cupsole with Heritage Pivot Circles',
      Collar: 'Padded Low-Cut Profile'
    },
    highlights: [
      'Durable stitched leather overlays hold crisp structure wear after wear',
      'Perforated toe box improves breathability while preserving iconic clean lines',
      'Low-cut padded collar pairs effortlessly with tailored trousers or everyday denim'
    ],
    description: 'Since 1982, the Air Force 1 ’07 defines clean street versatility with encapsulated Nike Air cushioning.',
    sold_count: 35700
  },
  {
    slug: 'apple-watch-ultra-2-titanium',
    title: 'Apple Watch Ultra 2 (GPS + Cellular, 49mm Titanium Case) — 3000-Nit Sapphire Display, Dual-Frequency GPS, Depth Gauge & 36-Hr Battery',
    subtitle: 'Rugged aerospace titanium adventure watch at $799.00 official retail price',
    brand: 'Apple',
    category: 'Fitness & Wellness',
    subcategory: 'Wearables',
    price: 799.00,
    original_price: 799.00,
    rating: 4.9,
    stock: 28,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Apple Authorized Store',
    image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Case & Band', options: ['Natural Titanium / Trail Loop', 'Black Titanium / Ocean Band'] }],
    specs: {
      Case: '49mm Corrosion-Resistant Titanium (WR100 / EN13319 Dive)',
      Display: '3000-Nit Always-On Retina Flat Sapphire Crystal',
      GPS: 'Precision L1 + L5 Dual-Frequency GPS',
      Battery: 'Up to 36 Hours Normal / 72 Hours Low Power Mode'
    },
    highlights: [
      'Brightest Apple Watch display remains effortlessly readable in direct alpine sun or underwater',
      'Customizable Action button triggers workouts, dive waypoints, or 86dB emergency siren',
      'Tracks Training Load, Sleep Apnea notifications, ECG, and dual-sim cellular calls without your phone'
    ],
    description: 'Built in 49mm titanium for endurance athletes, divers, and high-altitude explorers.',
    sold_count: 28900
  },
  {
    slug: 'garmin-fenix-8-47mm-amoled',
    title: 'Garmin fenix 8 Multisport GPS Smartwatch (47mm Sapphire Titanium AMOLED) — Built-in LED Flashlight, Dive Rating & Speaker/Mic',
    subtitle: 'Ultra-endurance expedition wearable with 16-day AMOLED battery at $1,099.99 MSRP',
    brand: 'Garmin',
    category: 'Fitness & Wellness',
    subcategory: 'Wearables',
    price: 1099.99,
    original_price: 1099.99,
    rating: 4.8,
    stock: 16,
    is_prime: 1,
    is_best_seller: 0,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'Garmin Official Store',
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Finish', options: ['Carbon Gray DLC Titanium', 'Titanium / Spark Orange'] }],
    specs: {
      Lens: 'Scratch-Resistant Sapphire Crystal + Titanium Bezel',
      Battery: 'Up to 16 Days Smartwatch / 47 Hours Multi-Band GPS',
      Navigation: 'Preloaded TopoActive Maps + Dynamic Round-Trip Routing',
      Dive: '40-Meter Leakproof Inductive Buttons'
    },
    highlights: [
      'Multi-day ultra battery lets you cross backcountry traverses without carrying a charger',
      'Built-in variable-intensity LED flashlight with red night-vision safety mode',
      'Targeted strength-training plans, Hill Score, Endurance Score, and morning HRV readiness'
    ],
    description: 'Uncompromising expedition toughness with a vivid 1.4-inch AMOLED sapphire face and 40-meter dive buttons.',
    sold_count: 14300
  },
  {
    slug: 'amazon-kindle-paperwhite-16gb',
    title: 'Amazon Kindle Paperwhite (16GB, Latest Generation) — 7-Inch Glare-Free 300 ppi Display, Adjustable Warm Light & 12-Week Battery',
    subtitle: 'Original $159.99 edition — 25% faster page turns & IPX8 waterproof travel reading',
    brand: 'Amazon Kindle',
    category: 'Books & Media',
    subcategory: 'E-Readers',
    price: 159.99,
    original_price: 159.99,
    rating: 4.9,
    stock: 88,
    is_prime: 1,
    is_best_seller: 1,
    is_arm_choice: 1,
    is_deal: 0,
    deal_claimed: 0,
    subscribe_save_eligible: 0,
    seller_name: 'ARM Books Direct',
    image: 'https://images.unsplash.com/photo-1544716278-e513176f20b5?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1544716278-e513176f20b5?auto=format&fit=crop&w=900&q=80'],
    variants: [{ name: 'Color', options: ['Black (16GB)', 'Jade (16GB)', 'Raspberry (16GB)'] }],
    specs: {
      Display: '7.0" Glare-Free Carta E-Ink (300 ppi)',
      Frontlight: '17 LEDs Adjustable White to Warm Amber',
      Battery: 'Up to 12 Weeks via USB-C Charging',
      Protection: 'IPX8 Waterproof (60 Mins in 2m Fresh Water)'
    },
    highlights: [
      'Laser-crisp 300 ppi glare-free paper screen reads cleanly under midday beach sunlight or bedside',
      '25% snappier page turns glide effortlessly through long non-fiction references and novels',
      'Holds thousands of titles offline with zero distracting social notifications'
    ],
    description: 'Purposely distraction-free long-form reading with a flush 7-inch 300 ppi E-Ink display and 12-week battery.',
    sold_count: 33600
  }
];

export function ensureSeeded(): void {
  const existingCount = (db.prepare(`SELECT COUNT(*) as c FROM products`).get() as { c: number }).c;

  // Prepare product, offer, review, and Q&A statements for initial seeding and incremental syncing
  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, title, subtitle, brand, category, subcategory, price, original_price, rating, review_count,
      stock, is_prime, is_best_seller, is_arm_choice, is_deal, deal_claimed, subscribe_save_eligible,
      seller_name, fulfilled_by_arm, image, images_json, variants_json, specs_json, highlights_json,
      description, sold_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertOffer = db.prepare(`
    INSERT INTO product_offers (product_id, seller_name, seller_rating, price, shipping_fee, is_prime, fulfilled_by_arm, condition_label)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase, helpful_count, variant_label, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertQuestion = db.prepare(`
    INSERT INTO questions (product_id, author_name, question, votes, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertAnswer = db.prepare(`
    INSERT INTO answers (question_id, author_name, is_seller, answer, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const sampleReviewTemplates = [
    {
      author: 'Marcus Vance',
      rating: 5,
      title: 'Exceeds every expectation — build quality and speed are phenomenal',
      comment: 'Arrived overnight via ARM Prime in pristine recyclable packaging. Setup took under 3 minutes and daily performance blows away competing flagship models I tested side-by-side.',
      helpful: 42,
      daysAgo: '-12 days'
    },
    {
      author: 'Elena Rostova',
      rating: 5,
      title: 'Hands down the smartest upgrade I made this year',
      comment: 'I researched alternatives for weeks before pulling the trigger during an ARM Deal. Attention to detail, thermal silence, and reliability make it worth every single penny.',
      helpful: 27,
      daysAgo: '-6 days'
    },
    {
      author: 'Devon Brooks',
      rating: 4,
      title: 'Rock-solid value with crisp documentation',
      comment: 'Works right out of the box as advertised. Knocked off half a star only because I wish an extra braided accessory pouch came standard, though performance itself is a straight 10/10.',
      helpful: 14,
      daysAgo: '-3 days'
    },
    {
      author: 'Priya Nair',
      rating: 5,
      title: 'ARM Prime overnight delivery + flawless quality control',
      comment: 'Ordered at 9 PM and it was waiting at my front door by 8 AM the next morning. Build finish feels genuinely premium.',
      helpful: 19,
      daysAgo: '-1 day'
    }
  ];

  const seedSingleProduct = (p: SeedProduct): number => {
    const res = insertProduct.run(
      p.slug,
      p.title,
      p.subtitle,
      p.brand,
      p.category,
      p.subcategory,
      p.price,
      p.original_price,
      p.rating,
      sampleReviewTemplates.length,
      p.stock,
      p.is_prime,
      p.is_best_seller,
      p.is_arm_choice,
      p.is_deal,
      p.deal_claimed,
      p.subscribe_save_eligible,
      p.seller_name,
      p.image,
      JSON.stringify(p.images),
      JSON.stringify(p.variants),
      JSON.stringify(p.specs),
      JSON.stringify(p.highlights),
      p.description,
      p.sold_count
    );
    const pid = Number(res.lastInsertRowid);

    // Seed Primary & 3P Seller Offers (Buy Box + Other Sellers!)
    insertOffer.run(pid, p.seller_name, 99, p.price, 0, 1, 1, 'New');
    insertOffer.run(pid, 'Pacific Tech & Living Co.', 96, Number((p.price * 1.03).toFixed(2)), 0, 1, 1, 'New');
    insertOffer.run(pid, 'ARM Warehouse Renewed', 94, Number((p.price * 0.87).toFixed(2)), 0, 1, 1, 'Open-Box Like New');

    // Seed Verified Reviews
    const variantDefault = p.variants[0]?.options[0] || 'Standard Edition';
    for (const rev of sampleReviewTemplates) {
      const createdAt = (db.prepare(`SELECT datetime('now', ?) as d`).get(rev.daysAgo) as { d: string }).d;
      insertReview.run(pid, null, rev.author, rev.rating, rev.title, rev.comment, 1, rev.helpful, variantDefault, createdAt);
    }

    // Seed Customer Q&A
    const q1 = insertQuestion.run(
      pid,
      'Jordan K.',
      `Is this covered by the full manufacturer warranty when purchased through ${p.seller_name} on ARM Store?`,
      16,
      (db.prepare(`SELECT datetime('now', '-18 days') as d`).get() as { d: string }).d
    );
    insertAnswer.run(
      Number(q1.lastInsertRowid),
      `${p.seller_name} (Official Seller)`,
      1,
      `Yes! Every unit shipped by ${p.seller_name} and Fulfilled by ARM includes full 1-year manufacturer warranty coverage plus ARM Store's 30-day hassle-free return guarantee.`,
      (db.prepare(`SELECT datetime('now', '-17 days') as d`).get() as { d: string }).d
    );

    const q2 = insertQuestion.run(
      pid,
      'Samira H.',
      'Does it support international voltage (100V–240V) out of the box for travel?',
      9,
      (db.prepare(`SELECT datetime('now', '-8 days') as d`).get() as { d: string }).d
    );
    insertAnswer.run(
      Number(q2.lastInsertRowid),
      'Marcus Vance (Verified Buyer)',
      0,
      'Confirmed — I traveled across London, Dubai, and Tokyo last month and it worked seamlessly without any step-down transformer.',
      (db.prepare(`SELECT datetime('now', '-7 days') as d`).get() as { d: string }).d
    );

    return pid;
  };

  if (existingCount > 0) {
    const existingSlugs = new Set(
      (db.prepare(`SELECT slug FROM products`).all() as { slug: string }[]).map((r) => r.slug)
    );
    let addedCount = 0;
    for (const p of CATALOG) {
      if (!existingSlugs.has(p.slug)) {
        seedSingleProduct(p);
        addedCount += 1;
      }
    }
    if (addedCount > 0) {
      console.log(`[ARM Store DB] Synced ${addedCount} new catalog products with offers, reviews, and Q&A.`);
    }
    return;
  }

  console.log('[ARM Store DB] Seeding initial marketplace database...');

  // 1. Seed Users
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, is_prime, prime_plan, wallet_balance, default_city, default_zip)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const demoShopperRes = insertUser.run(
    'Alex Mercer',
    'alex@armstore.com',
    hashPassword('armstore123'),
    'customer',
    1,
    'annual',
    125.00,
    'Seattle',
    '98101'
  );
  const shopperId = Number(demoShopperRes.lastInsertRowid);

  insertUser.run(
    'Sarah Chen (Seller Admin)',
    'admin@armstore.com',
    hashPassword('admin123'),
    'admin',
    1,
    'annual',
    500.00,
    'San Francisco',
    '94105'
  );

  // 2. Seed Addresses (Home, Office, and ARM Locker!)
  const insertAddress = db.prepare(`
    INSERT INTO addresses (user_id, label, full_name, phone, street, city, state, zip, country, is_locker, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAddress.run(shopperId, 'Home', 'Alex Mercer', '+1 (206) 555-0194', '742 Evergreen Terrace, Apt 12B', 'Seattle', 'WA', '98101', 'United States', 0, 1);
  insertAddress.run(shopperId, 'Engineering Studio', 'Alex Mercer', '+1 (206) 555-0194', '400 Broad Street, Suite 900', 'Seattle', 'WA', '98109', 'United States', 0, 0);
  insertAddress.run(shopperId, 'ARM Locker - Downtown Hub', 'Alex Mercer', '+1 (206) 555-0194', 'ARM Locker #A84, 1501 Pike Place Concourse', 'Seattle', 'WA', '98101', 'United States', 1, 0);

  // 3. Seed Products, 3P Offers, Verified Reviews & Q&A
  const insertedProductIds: number[] = CATALOG.map((p) => seedSingleProduct(p));

  // 4. Seed Coupons & Gift Cards
  const insertCoupon = db.prepare(`
    INSERT INTO coupons (code, description, discount_type, discount_value, min_order, prime_only, active)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `);
  insertCoupon.run('ARM10', '10% off storewide orders over $50', 'percent', 10, 50, 0);
  insertCoupon.run('PRIME20', '20% exclusive ARM Prime member savings on orders over $150', 'percent', 20, 150, 1);
  insertCoupon.run('WELCOME15', '$15 instant welcome discount on orders over $75', 'fixed', 15, 75, 0);
  insertCoupon.run('SILICON50', '$50 off flagship workstation & tech orders over $500', 'fixed', 50, 500, 0);

  const insertGiftCard = db.prepare(`
    INSERT INTO gift_cards (code, amount, is_redeemed)
    VALUES (?, ?, 0)
  `);
  insertGiftCard.run('ARM-GIFT-50', 50);
  insertGiftCard.run('ARM-GIFT-100', 100);
  insertGiftCard.run('ARM-GIFT-250', 250);

  // 5. Seed Wishlists for Demo Shopper
  const wl1 = db.prepare(`INSERT INTO wishlists (user_id, name, privacy, is_default) VALUES (?, ?, 'private', 1)`).run(shopperId, 'Dream Workstation Setup');
  const wl2 = db.prepare(`INSERT INTO wishlists (user_id, name, privacy, is_default) VALUES (?, ?, 'public', 0)`).run(shopperId, 'Home Espresso & Wellness');
  const insWlItem = db.prepare(`INSERT INTO wishlist_items (wishlist_id, product_id) VALUES (?, ?)`);
  if (insertedProductIds[0]) insWlItem.run(Number(wl1.lastInsertRowid), insertedProductIds[0]);
  if (insertedProductIds[2]) insWlItem.run(Number(wl1.lastInsertRowid), insertedProductIds[2]);
  if (insertedProductIds[17]) insWlItem.run(Number(wl2.lastInsertRowid), insertedProductIds[17]);

  // 6. Seed Sample Cart Item + Saved-For-Later Item for Demo Shopper
  const insCart = db.prepare(`
    INSERT INTO cart_items (user_id, product_id, quantity, selected, saved_for_later, is_subscription, selected_variant, seller_name)
    VALUES (?, ?, ?, 1, ?, 0, ?, ?)
  `);
  if (insertedProductIds[5]) {
    insCart.run(shopperId, insertedProductIds[5], 1, 0, 'Matte Obsidian', 'AuraLux Official Store');
  }
  if (insertedProductIds[9]) {
    insCart.run(shopperId, insertedProductIds[9], 1, 1, 'Space Gray', 'ARM Retail Direct');
  }

  // 7. Seed 2 Realistic Historical Orders for Demo Shopper (Delivered + Out for Delivery!)
  const defaultAddressJson = JSON.stringify({
    label: 'Home',
    full_name: 'Alex Mercer',
    phone: '+1 (206) 555-0194',
    street: '742 Evergreen Terrace, Apt 12B',
    city: 'Seattle',
    state: 'WA',
    zip: '98101',
    country: 'United States'
  });

  const insOrder = db.prepare(`
    INSERT INTO orders (
      order_number, user_id, status, subtotal, shipping_fee, tax, discount_amount, wallet_used, total,
      coupon_code, delivery_speed, shipping_address_json, payment_method, tracking_number, estimated_delivery, created_at
    ) VALUES (?, ?, ?, ?, 0, ?, ?, 0, ?, ?, 'ARM Prime Overnight', ?, 'Visa •••• 4242', ?, ?, ?)
  `);
  const insOrderItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, title, image, brand, price, quantity, selected_variant, seller_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const ord1Res = insOrder.run(
    'ARM-114-8920411-7731',
    shopperId,
    'Delivered',
    183.00,
    14.64,
    0,
    197.64,
    null,
    defaultAddressJson,
    'ARM-TRK-99284102US',
    'Delivered',
    (db.prepare(`SELECT datetime('now', '-9 days') as d`).get() as { d: string }).d
  );
  const ord1Id = Number(ord1Res.lastInsertRowid);
  insOrderItem.run(ord1Id, insertedProductIds[3], CATALOG[3].title, CATALOG[3].image, CATALOG[3].brand, 139.00, 1, 'Tactile Brown / Carbon Slate', CATALOG[3].seller_name);
  insOrderItem.run(ord1Id, insertedProductIds[25], CATALOG[25].title, CATALOG[25].image, CATALOG[25].brand, 44.00, 1, 'Hardcover + Digital PDF', CATALOG[25].seller_name);

  const ord2Res = insOrder.run(
    'ARM-114-5531908-4019',
    shopperId,
    'Out for Delivery',
    549.00,
    39.53,
    54.90,
    533.63,
    'ARM10',
    defaultAddressJson,
    'ARM-TRK-88412059US',
    'Arriving Today by 8:00 PM',
    (db.prepare(`SELECT datetime('now', '-1 day') as d`).get() as { d: string }).d
  );
  const ord2Id = Number(ord2Res.lastInsertRowid);
  insOrderItem.run(ord2Id, insertedProductIds[13], CATALOG[13].title, CATALOG[13].image, CATALOG[13].brand, 549.00, 1, '1TB Anti-Glare Etched OLED', CATALOG[13].seller_name);

  console.log(`[ARM Store DB] Seeded ${CATALOG.length} products, offers, reviews, Q&A, coupons, gift cards, and demo accounts.`);
}
