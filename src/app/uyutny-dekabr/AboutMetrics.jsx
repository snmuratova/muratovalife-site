'use client';
import {useEffect} from 'react';
import {visit,metric} from './metrics';
export default function AboutMetrics(){useEffect(()=>{visit();const el=document.getElementById('advent-free-start');const click=()=>metric('free');el?.addEventListener('click',click);return()=>el?.removeEventListener('click',click);},[]);return null;}
