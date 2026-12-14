const businessCustomerReview = {
    name: 'Priya S.',
    photo: 'portrait-business',
    quote: 'The bulk enquiry let me share what we needed collected from our office and ask about regular pickups.',
    role: 'Small Business',
    rating: 5,
};

const companyReviews = [
    {
        name: 'Rahul Mehta',
        quote: 'Recyclo made our e-waste disposal simple, secure and truly impactful. The pickup was on time and the process was completely hassle-free.',
        role: 'IT Head, NovaTech Solutions',
        rating: 5,
    },
    {
        name: 'Priya Sharma',
        quote: 'We regularly sell bulk IT assets to Recyclo and have always received great value, complete data security and excellent support.',
        role: 'Operations Manager, EduCore',
        rating: 5,
    },
    {
        name: 'Vikram Desai',
        quote: 'A reliable and professional partner for our sustainability goals. Recyclo helps us close the loop on our electronic assets.',
        role: 'Sustainability Lead, GreenBuild',
        rating: 5,
    },
];

export const businessCustomerReviews = [businessCustomerReview, ...companyReviews];

export const customerReviews = [
    {
        name: 'Rohan D.',
        photo: 'portrait-seller',
        quote: 'I could list the old devices and cables together and suggest a day when someone would be home for collection.',
        role: 'Household Seller',
        rating: 5,
    },
    businessCustomerReview,
    {
        name: 'Amit R.',
        photo: 'portrait-buyer',
        quote: 'The descriptions helped me compare refurbished devices before choosing one for our spare workstation.',
        role: 'Marketplace Buyer',
        rating: 4,
    },
    ...companyReviews,
];
