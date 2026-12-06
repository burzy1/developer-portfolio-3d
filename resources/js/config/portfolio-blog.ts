import type { BlogCategoryItem } from '@/types/portfolio';

export const blogCategories: BlogCategoryItem[] = [
    { label: 'All Articles', value: 'all' },
    { label: 'Web Development', value: 'web' },
    {
        label: 'Software Engineering',
        value: 'software-engineering',
    },
    { label: 'Artificial Intelligence', value: 'ai' },
    { label: 'Database Engineering', value: 'database' },
    { label: 'Mobile Development', value: 'mobile' },
    { label: 'Development Tools', value: 'tools' },
    { label: 'Other', value: 'other' },
];
