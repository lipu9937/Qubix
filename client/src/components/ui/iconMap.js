import { MessageSquare, Layers, Receipt, LifeBuoy, Zap, ShieldCheck, Rocket, Heart, Star, Clock, Code, Palette, Smartphone, Users, Award, Sparkles, Globe, Target, Lightbulb, BadgeCheck, Mail, Phone, MapPin, MessageCircle, Facebook, Github, Instagram, Linkedin, Twitter, Youtube, Dribbble, Send, Link as LinkIcon, Calendar, Briefcase, Headphones } from "lucide-react";

// Icons the admin can pick for "Why us" cards. Add more here and in the admin dropdown if needed.
export const iconNames = ["MessageSquare", "Layers", "Receipt", "LifeBuoy", "Zap", "ShieldCheck", "Rocket", "Heart", "Star", "Clock", "Code", "Palette", "Smartphone", "Users", "Award", "Sparkles", "Globe", "Target", "Lightbulb", "BadgeCheck"];
const map = { Mail, Phone, MapPin, MessageCircle, Facebook, Github, Instagram, Linkedin, Twitter, Youtube, Dribbble, Send, Link: LinkIcon, Calendar, Briefcase, Headphones, MessageSquare, Layers, Receipt, LifeBuoy, Zap, ShieldCheck, Rocket, Heart, Star, Clock, Code, Palette, Smartphone, Users, Award, Sparkles, Globe, Target, Lightbulb, BadgeCheck };
export const contactIconNames = ["Mail", "Phone", "Clock", "MapPin", "MessageCircle", "Globe", "Calendar", "Briefcase", "Headphones", "Link"];
export const socialIconNames = ["MessageCircle", "Instagram", "Facebook", "Linkedin", "Twitter", "Youtube", "Github", "Dribbble", "Send", "Globe", "Mail", "Link"];

// Only allow safe link types from admin-entered URLs (blocks "javascript:" and similar)
export const safeUrl = (u = "") => (/^(https?:\/\/|mailto:|tel:|\/)/i.test(u.trim()) ? u.trim() : "");

// Accepts a Google Maps / OpenStreetMap embed link, or the whole <iframe> code pasted from Google Maps
export const safeMapUrl = (v = "") => {
  const m = v.match(/src=["']([^"']+)["']/i);
  const u = (m ? m[1] : v).trim();
  return /^https:\/\/(www\.google\.com\/maps\/embed|maps\.google\.com\/|www\.openstreetmap\.org\/export\/embed)/i.test(u) ? u : "";
};

export const getIcon = (name) => map[name] || Sparkles;
