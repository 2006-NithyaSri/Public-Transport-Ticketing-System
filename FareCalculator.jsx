
import { useState } from "react";

function FareCalculator() {
  const [distance, setDistance] = useState("");
  const [fare, setFare] = useState(null);

  const calculateFare = () => {
    const km = Number(distance);

    if (km > 0) {
      setFare(km * 2);
    } else {
      setFare(null);
    }
  };

  return (
    <div className="fare-page">
      <section className="fare-banner">
        <span>SMART TRAVEL TOOLS</span>
        <h1>Fare Calculator</h1>
        <p>Know your estimated travel cost before you start your journey.</p>
      </section>

      <div className="fare-calculator-card">
        <div className="fare-icon">₹</div>
        <h2>Calculate Your Fare</h2>
        <p className="fare-description">
          Enter your travel distance to estimate your ticket price.
        </p>

        <label htmlFor="distance">Travel Distance (KM)</label>
        <div className="fare-input-wrapper">
          <input
            id="distance"
            type="number"
            min="0.1"
            step="any"
            placeholder="e.g. 12"
            value={distance}
            onChange={(e) => {
              setDistance(e.target.value);
              setFare(null);
            }}
          />
          <span>KM</span>
        </div>

        <div className="fare-rate">
          <span>Standard fare rate</span>
          <strong>₹2 / KM</strong>
        </div>

        <button className="fare-calculate-btn" onClick={calculateFare}>
          Calculate Fare →
        </button>

        {fare !== null && (
          <div className="fare-result">
            <span>Estimated Ticket Fare</span>
            <strong>₹{fare.toFixed(2)}</strong>
            <p>For {Number(distance)} km of travel</p>
          </div>
        )}

        {distance !== "" && Number(distance) <= 0 && (
          <p className="fare-error">Please enter a distance greater than zero.</p>
        )}

        <p className="fare-note">
          * This is an estimate based on ₹2 per kilometre.
        </p>
      </div>
    </div>
  );
}

export default FareCalculator;

