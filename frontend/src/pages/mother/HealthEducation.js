
import React, { useState } from "react";

import DashboardLayout from "../../layouts/DashboardLayout";
import RecommendedResources from "../../components/RecommendedResources";
import { apiFetch } from "../../api/api";

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

const buttonStyle = {
  background: "var(--primary-blue)",
  color: "white",
  padding: "10px 18px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const topics = [
  "Postpartum recovery",
  "Postpartum depression",
  "Breastfeeding",
  "Cesarean recovery",
  "Postpartum nutrition",
  "Pelvic floor",
  "Postpartum exercise",
  "Sleep and fatigue"
];

function HealthEducation() {

  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState([]);
  const [videos, setVideos] = useState([]);

  const [articleLoading, setArticleLoading] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);

  const [articleError, setArticleError] = useState("");
  const [videoError, setVideoError] = useState("");

  const [searched, setSearched] = useState(false);
  const [videosRequested, setVideosRequested] = useState(false);

  const searchArticles = async (topic) => {

    const value = topic.trim();

    if (!value || articleLoading) return;

    setQuery(value);
    setArticleLoading(true);
    setArticleError("");
    setArticles([]);
    setSearched(true);

    try {

      const data = await apiFetch(
        `/health/search?query=${encodeURIComponent(value)}`
      );

      setArticles(Array.isArray(data) ? data : []);

    } catch (err) {

      setArticleError(
        err.message || "Unable to load health articles."
      );

    } finally {

      setArticleLoading(false);
    }
  };

  const loadVideos = async () => {

    if (videoLoading) return;

    setVideoLoading(true);
    setVideoError("");
    setVideosRequested(true);
    setVideos([]);

    try {

      const data = await apiFetch("/youtube/postpartum");

      setVideos(
        Array.isArray(data)
          ? data.filter(
              (video) =>
                /^[A-Za-z0-9_-]{11}$/.test(video.videoId)
            )
          : []
      );

    } catch (err) {

      setVideoError(
        err.message || "Unable to load recovery videos."
      );

    } finally {

      setVideoLoading(false);
    }
  };

  const trustedArticleLink = (link) => {

    try {

      const url = new URL(link);

      return (
        url.protocol === "https:" &&
        url.hostname === "medlineplus.gov" &&
        !url.username &&
        !url.password
      );

    } catch {

      return false;
    }
  };

  return (

    <DashboardLayout>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "28px"
      }}>

        <header>

          <h1>Health Education</h1>

          <p style={{ color: "var(--text-secondary)" }}>
            Explore maternal health resources and
            educational information about postpartum recovery.
          </p>

        </header>

        <section style={{
          ...cardStyle,
          borderLeft: "4px solid var(--primary-blue)"
        }}>

          <h3 style={{ marginTop: 0 }}>
            Your Recovery and Wellbeing
          </h3>

          <p>
            Educational resources can help you understand
            postpartum recovery, but they do not replace
            individual medical assessment or treatment.
          </p>

          <p>
            Seek immediate medical attention for severe
            bleeding, chest pain, difficulty breathing,
            severe headache, fever, or thoughts of harming
            yourself or your baby.
          </p>

        </section>

        <RecommendedResources />

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Explore Health Topics
          </h2>

          <p style={{ color: "var(--text-secondary)" }}>
            Search educational articles from MedlinePlus,
            a service of the U.S. National Library of Medicine.
          </p>

          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "20px"
          }}>

            {topics.map((topic) => (

              <button
                key={topic}
                type="button"
                disabled={articleLoading}
                onClick={() => searchArticles(topic)}
                style={{
                  background: "var(--bg-main)",
                  border: "1px solid var(--border-light)",
                  color: "var(--text-primary)",
                  borderRadius: "20px",
                  padding: "10px 16px",
                  cursor: "pointer"
                }}
              >
                {topic}
              </button>

            ))}

          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              searchArticles(query);
            }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px"
            }}
          >

            <input
              aria-label="Health topic"
              placeholder="Search a health topic..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={120}
              disabled={articleLoading}
              required
              style={{
                flex: 1,
                minWidth: "180px",
                padding: "12px",
                border: "1px solid var(--border-light)",
                borderRadius: "8px"
              }}
            />

            <button
              type="submit"
              disabled={articleLoading || !query.trim()}
              style={buttonStyle}
            >
              {articleLoading ? "Searching..." : "Search"}
            </button>

          </form>

          <p style={{
            fontSize: "13px",
            color: "var(--text-secondary)"
          }}>
            Search terms are sent to an external information
            provider. Do not enter your name, medical record
            number or other personal information.
          </p>

          {articleLoading && (
            <p role="status">Loading articles...</p>
          )}

          {articleError && (
            <p role="alert" style={{ color: "#b91c1c" }}>
              {articleError}
            </p>
          )}

          {!articleLoading &&
            !articleError &&
            searched &&
            articles.length === 0 && (
              <p>No matching articles found.</p>
          )}

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "16px",
            marginTop: "24px"
          }}>

            {articles
              .filter((article) =>
                trustedArticleLink(article.link)
              )
              .map((article, index) => (

                <article
                  key={`${article.link}-${index}`}
                  style={{
                    ...cardStyle,
                    padding: "20px"
                  }}
                >

                  <small style={{
                    color: "var(--text-secondary)"
                  }}>
                    MedlinePlus
                  </small>

                  <h3>{article.title}</h3>

                  <p style={{ lineHeight: "1.7" }}>
                    {article.summary ||
                      "Read the complete educational article."}
                  </p>

                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Read Full Article
                  </a>

                </article>

              ))}

          </div>

        </section>

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Recovery Videos
          </h2>

          <p style={{ color: "var(--text-secondary)" }}>
            Explore publicly available YouTube videos.
            These search results have not been individually
            reviewed or medically endorsed by WellBorn.
          </p>

          <button
            onClick={loadVideos}
            disabled={videoLoading}
            style={buttonStyle}
          >
            {videoLoading
              ? "Loading..."
              : videosRequested
                ? "Refresh Videos"
                : "Load Recovery Videos"}
          </button>

          {videoError && (
            <p role="alert" style={{ color: "#b91c1c" }}>
              {videoError}
            </p>
          )}

          {!videoLoading &&
            !videoError &&
            videosRequested &&
            videos.length === 0 && (
              <p>No videos are currently available.</p>
          )}

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            marginTop: "24px"
          }}>

            {videos.map((video) => (

              <article
                key={video.videoId}
                style={{
                  border: "1px solid var(--border-light)",
                  borderRadius: "12px",
                  padding: "20px"
                }}
              >

                <small style={{
                  color: "var(--text-secondary)"
                }}>
                  External video · YouTube
                </small>

                <h3>{video.title}</h3>

                <a
                  href={
                    `https://www.youtube.com/watch?v=${video.videoId}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on YouTube
                </a>

              </article>

            ))}

          </div>

        </section>

      </div>

    </DashboardLayout>
  );
}

export default HealthEducation;
