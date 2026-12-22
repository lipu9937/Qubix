import { MessageSquare, Layers, Receipt, LifeBuoy, Zap, ShieldCheck, Rocket, Heart, Star, Clock, Code, Palette, Smartphone, Users, Award, Sparkles, Globe, Target, Lightbulb, BadgeCheck } from "lucide-react";

// Icons the admin can pick for "Why us" cards. Add more here and in the admin dropdown if needed.
export const iconNames = ["MessageSquare", "Layers", "Receipt", "LifeBuoy", "Zap", "ShieldCheck", "Rocket", "Heart", "Star", "Clock", "Code", "Palette", "Smartphone", "Users", "Award", "Sparkles", "Globe", "Target", "Lightbulb", "BadgeCheck"];
const map = { MessageSquare, Layers, Receipt, LifeBuoy, Zap, ShieldCheck, Rocket, Heart, Star, Clock, Code, Palette, Smartphone, Users, Award, Sparkles, Globe, Target, Lightbulb, BadgeCheck };
export const getIcon = (name) => map[name] || Sparkles;
