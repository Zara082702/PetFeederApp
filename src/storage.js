import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, startOfToday, toStr } from './utils';


const KEY = 'petfeeder.inventory.v1';
const PET_KEY = 'petfeeder.pet.v1';
const MEALS_KEY = 'petfeeder.meals.v1';

function ago(n) {
  return toStr(addDays(startOfToday(), -n));
}
function ahead(n) {
  return toStr(addDays(startOfToday(), n));
}


function sampleItems() {
  return [
    {
      id: 's1',
      name: 'Adult Dry Food',
      brand: 'Pedigree',
      category: 'dry',
      price: 1850,
      weightKg: 10,
      dailyUseG: 250,
      boughtOn: ago(20),
      expiresOn: ahead(240),
      ingredients: 'Beef, rice, corn',
      notes: 'Stored in the sealed bin.',
    },
    {
      id: 's2',
      name: 'Tuna Pouches',
      brand: 'Whiskas',
      category: 'wet',
      price: 420,
      weightKg: 1,
      dailyUseG: 120,
      boughtOn: ago(6),
      expiresOn: ahead(120),
      ingredients: 'Tuna, fish broth',
      notes: '',
    },
    {
      id: 's3',
      name: 'Dental Chews',
      brand: 'Greenies',
      category: 'treats',
      price: 350,
      weightKg: 0.5,
      dailyUseG: 20,
      boughtOn: ago(5),
      expiresOn: ahead(300),
      ingredients: 'Chicken, oats',
      notes: 'One chew after dinner.',
    },
  ];
}

async function read(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

async function write(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    
  }
}

export const loadItems = () => read(KEY, sampleItems());
export const saveItems = (items) => write(KEY, items);


export async function loadPet() {
  const p = await read(PET_KEY, null);
  return {
    name: p && typeof p.name === 'string' ? p.name : '',
    allergies: p && Array.isArray(p.allergies) ? p.allergies : [],
  };
}
export const savePet = (pet) => write(PET_KEY, pet);


export async function loadMeals() {
  const m = await read(MEALS_KEY, {});
  return m && typeof m === 'object' ? m : {};
}
export const saveMeals = (meals) => write(MEALS_KEY, meals);
