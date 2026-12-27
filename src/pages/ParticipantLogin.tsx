import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import modeLogo from "../assets/ModeLogo.png";
import { useSession } from "../lib/session";
import "./ParticipantLogin.css";

export function ParticipantLogin() {
  const [participantId, setParticipantId] = useState("");
  const [error, setError] = useState("");

  const { session, startSession } = useSession();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);

  if (session) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      await startSession(participantId);

      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start session.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="participant-page">
      <div className="participant-shell">
        <section className="participant-intro">
          <div className="participant-intro-pattern" aria-hidden="true">
            <span className="pattern-circle pattern-circle-one" />
            <span className="pattern-circle pattern-circle-two" />
            <span className="pattern-line pattern-line-one" />
            <span className="pattern-line pattern-line-two" />
          </div>

          <div className="participant-intro-content">
            <div className="participant-logo">
              <img src={modeLogo} alt="MODE" />
              <span>MODE</span>
            </div>

            <p className="participant-eyebrow">A guided shopping study</p>

            <h1>Shape the future of online fashion.</h1>

            <p className="participant-intro-copy">
              Explore the MODE store and complete a series of everyday shopping
              tasks. Your experience will help us understand how people discover
              products online.
            </p>

            <div className="participant-activities">
              <h2>What you will be doing</h2>

              <p>
                During this study, you will complete a series of shopping tasks
                using different versions of an online fashion store.
              </p>

              <ol className="participant-steps">
                <li>
                  <span>01</span>
                  <div>
                    <strong>Browse products</strong>
                    <p>
                      Explore the available products and find a specified item.
                    </p>
                  </div>
                </li>
                <li>
                  <span>02</span>
                  <div>
                    <strong>Search for a product</strong>
                    <p>
                      Use search or filtering features to locate a particular
                      product.
                    </p>
                  </div>
                </li>
                <li>
                  <span>03</span>
                  <div>
                    <strong>Add products to your cart</strong>
                    <p>
                      Choose the requested size and add the product to your
                      cart.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>

          <p className="participant-study-note">
            <i className="bi bi-shield-check"></i>
            Your session is for research purposes only.
          </p>
        </section>

        <section className="participant-card">
          <div className="participant-card-heading">
            <h2>Welcome to MODE</h2>

            <p className="participant-description">
              Enter the participant ID provided by the researcher to begin.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="participantId">Participant ID</label>

            <input
              id="participantId"
              type="text"
              placeholder="e.g. P001"
              value={participantId}
              autoComplete="off"
              maxLength={10}
              onChange={(e) => {
                setParticipantId(e.target.value.toUpperCase());
                setError("");
              }}
              required
            />

            {error && (
              <p role="alert" className="login-error">
                {error}
              </p>
            )}

            <button type="submit" disabled={isLoading}>
              {isLoading ? "Starting Session..." : "Start Session"}
            </button>
          </form>

          <p className="participant-footer">
            Bachelor's CCD Research Prototype
          </p>
        </section>
      </div>
    </main>
  );
}
