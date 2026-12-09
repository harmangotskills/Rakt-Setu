import React from 'react';

const STORIES = [
  {
    quote:
      '"Giving blood takes less than 20 minutes from check-in to juice. Knowing my O+ donation directly supported emergency trauma surgeries in Patiala is an unmatched feeling."',
    initials: 'AS',
    author: 'Aarav Sharma',
    role: 'Regular O+ Voluntary Donor • 7 Donations (21 Lives Saved)',
  },
  {
    quote:
      '"During critical pediatric trauma, minutes determine survival. Real-time visibility into compatible blood units in regional depots has saved lives repeatedly in our emergency unit."',
    initials: 'MK',
    author: 'Dr. Manpreet Kaur',
    role: 'Chief Trauma Surgeon • Govt. Rajindra Hospital, Patiala',
  },
  {
    quote:
      '"The apheresis process is completely safe and gentle. Donating platelets takes about an hour, and it directly sustains patients fighting aggressive leukemia."',
    initials: 'SS',
    author: 'Simranjit Singh',
    role: 'Apheresis Platelet Donor • Urban Estate, Patiala',
  },
];

export function DonorStoriesSection() {
  return (
    <section className="rs-section" id="donor-stories">
      <div className="rs-section-header">
        <span className="rs-section-eyebrow">HUMAN STORIES</span>
        <h2 className="rs-section-title">Real Donors. Real Surgeons. Real Lives Saved.</h2>
        <p className="rs-section-subtitle">
          Behind every barcode and cold-chain bag in our ledger is a voluntary citizen who gave 15
          minutes of their day.
        </p>
      </div>

      <div className="stories-grid">
        {STORIES.map((story) => (
          <div className="story-card" key={story.author}>
            <div>
              <div className="story-quote-symbol">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                </svg>
              </div>
              <p className="story-quote-text">{story.quote}</p>
            </div>
            <div className="story-author-profile">
              <div className="story-author-avatar">{story.initials}</div>
              <div className="story-author-info">
                <h4>{story.author}</h4>
                <p>{story.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
