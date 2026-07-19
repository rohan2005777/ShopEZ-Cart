
const express=require('express');
const cors=require('cors');
const app=express();
app.use(cors());
app.use(express.json());

const products=[
  {
    id: 1,
    name: 'Pro Ultrabook 14"',
    price: 89999,
    description: 'Ultra-thin silver chassis, high power efficiency, 16GB unified memory, and 512GB SSD storage.',
    image: '/images/laptop.png',
    rating: 4.8,
    reviews: 124,
    category: 'Electronics'
  },
  {
    id: 2,
    name: 'Studio Wireless Headphones',
    price: 14999,
    description: 'Industry-leading Active Noise Cancelling, personalized spatial audio, and premium memory foam cushioning.',
    image: '/images/headphones.png',
    rating: 4.9,
    reviews: 312,
    category: 'Audio'
  },
  {
    id: 3,
    name: 'Custom Mechanical Keyboard',
    price: 7999,
    description: 'Hot-swappable tactile brown switches, colorful doubleshot PBT keycaps, and brilliant custom RGB lighting.',
    image: '/images/keyboard.png',
    rating: 4.7,
    reviews: 88,
    category: 'Peripherals'
  }
];

app.get('/api/products',(req,res)=>res.json(products));

app.listen(5001,()=>console.log('Server running on port 5001'));
