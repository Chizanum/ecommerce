import { AppConfig } from "../models/app-config.model.js";

// Default Hero Config
const DEFAULT_HERO = {
    title: "The New\nStandard.",
    subtitle: "Elevate your everyday with our latest arrivals.",
    ctaText: "Shop Now",
    imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2940&auto=format&fit=crop"
};

// Default Promo Config
const DEFAULT_PROMO = {
    title: "Summer Sale Ends Soon",
    subtitle: "Limited Offer",
    ctaText: "Explore",
    imageUrl: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2940&auto=format&fit=crop"
};

export async function getHeroConfig(req, res) {
    try {
        let config = await AppConfig.findOne({ key: 'home_hero' });

        if (!config) {
            return res.status(200).json({ data: DEFAULT_HERO });
        }

        return res.status(200).json({ data: config.value });
    } catch (error) {
        console.error('Error fetching hero config:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

export async function updateHeroConfig(req, res) {
    try {
        const { title, subtitle, ctaText, imageUrl } = req.body;

        const value = {
            title: title || DEFAULT_HERO.title,
            subtitle: subtitle || DEFAULT_HERO.subtitle,
            ctaText: ctaText || DEFAULT_HERO.ctaText,
            imageUrl: imageUrl || DEFAULT_HERO.imageUrl
        };

        const config = await AppConfig.findOneAndUpdate(
            { key: 'home_hero' },
            { value },
            { new: true, upsert: true }
        );

        return res.status(200).json({ message: "Hero updated", data: config.value });
    } catch (error) {
        console.error('Error updating hero config:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

export async function getPromoConfig(req, res) {
    try {
        let config = await AppConfig.findOne({ key: 'home_promo' });

        if (!config) {
            return res.status(200).json({ data: DEFAULT_PROMO });
        }

        return res.status(200).json({ data: config.value });
    } catch (error) {
        console.error('Error fetching promo config:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

export async function updatePromoConfig(req, res) {
    try {
        const { title, subtitle, ctaText, imageUrl } = req.body;

        const value = {
            title: title || DEFAULT_PROMO.title,
            subtitle: subtitle || DEFAULT_PROMO.subtitle,
            ctaText: ctaText || DEFAULT_PROMO.ctaText,
            imageUrl: imageUrl || DEFAULT_PROMO.imageUrl
        };

        const config = await AppConfig.findOneAndUpdate(
            { key: 'home_promo' },
            { value },
            { new: true, upsert: true }
        );

        return res.status(200).json({ message: "Promo updated", data: config.value });
    } catch (error) {
        console.error('Error updating promo config:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}
