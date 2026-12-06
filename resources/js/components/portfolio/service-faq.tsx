import usePortfolioContent from '@/hooks/use-portfolio-content';
import { useState } from 'react';

import {
    CircleHelp,
    Plus,
    Minus,
} from 'lucide-react';

/* =========================================
   FREQUENTLY ASKED QUESTIONS
========================================= */

export default function ServiceFAQ() {
    const { serviceFAQs } = usePortfolioContent();


    const [activeId, setActiveId] =
        useState<number | null>(null);

    const toggleFAQ = (id: number) => {

        setActiveId(
            (previous) =>
                previous === id ? null : id,
        );
    };

    return (
        <section
            id="service-faq"
            className="portfolio-section services-section"
            aria-labelledby="service-faq-heading"
        >

            <div className="portfolio-container">

                <div className="academics-heading">

                    <span className="academics-eyebrow">

                        <CircleHelp size={16} />

                        QUESTIONS & ANSWERS

                    </span>

                    <h2 id="service-faq-heading">

                        Frequently Asked{' '}

                        <span className="portfolio-gradient-text">

                            Questions

                        </span>

                    </h2>

                    <p>

                        Common questions about my development
                        capabilities, project workflow and
                        collaboration opportunities.

                    </p>

                </div>

                <div className="service-faq-list">

                    {serviceFAQs.map((faq) => {

                        const isOpen =
                            activeId === faq.id;

                        const answerId =
                            `service-faq-answer-${faq.id}`;

                        const questionId =
                            `service-faq-question-${faq.id}`;

                        return (

                            <article
                                key={faq.id}
                                className={`service-faq-item ${
                                    isOpen
                                        ? 'service-faq-active'
                                        : ''
                                }`}
                            >

                                <h3>

                                    <button
                                        id={questionId}
                                        type="button"
                                        className="service-faq-question"
                                        aria-expanded={isOpen}
                                        aria-controls={answerId}
                                        onClick={() =>
                                            toggleFAQ(faq.id)
                                        }
                                    >

                                        <span>

                                            {faq.question}

                                        </span>

                                        {isOpen
                                            ? <Minus size={21} />
                                            : <Plus size={21} />}

                                    </button>

                                </h3>

                                <div
                                    id={answerId}
                                    hidden={!isOpen}
                                    aria-labelledby={questionId}
                                    className="service-faq-answer"
                                >

                                    <p>{faq.answer}</p>

                                </div>

                            </article>

                        );

                    })}

                </div>

            </div>

        </section>
    );
}