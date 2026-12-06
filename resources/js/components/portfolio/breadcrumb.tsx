import { Link } from '@inertiajs/react';

import {
    House,
    ChevronRight,
} from 'lucide-react';

import type {
    BreadcrumbItem,
} from '@/types/portfolio';

interface BreadcrumbProps {
    items: BreadcrumbItem[];
}

/* =========================================
   REUSABLE BREADCRUMB
========================================= */

export default function Breadcrumb({
    items,
}: BreadcrumbProps) {

    return (
        <nav
            className="portfolio-breadcrumb"
            aria-label="Breadcrumb"
        >

            <ol>

                <li>

                    <Link href="/">

                        <House size={15} />

                        <span>Home</span>

                    </Link>

                </li>

                {items.map((item, index) => (

                    <li key={`${item.label}-${index}`}>

                        <ChevronRight
                            size={14}
                            className="breadcrumb-separator"
                            aria-hidden="true"
                        />

                        {item.href &&
                        index !== items.length - 1 ? (

                            <Link href={item.href}>

                                {item.label}

                            </Link>

                        ) : (

                            <span
                                className="breadcrumb-current"
                                aria-current={
                                    index === items.length - 1
                                        ? 'page'
                                        : undefined
                                }
                            >

                                {item.label}

                            </span>

                        )}

                    </li>

                ))}

            </ol>

        </nav>
    );
}