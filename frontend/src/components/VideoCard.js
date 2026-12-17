import React from "react";

function VideoCard({ video }) {

    return (

        <div
            style={{
                background: "var(--bg-surface)",
                borderRadius: "12px",
                overflow: "hidden",
                border:
                    "1px solid var(--border-light)"
            }}
        >

            <img
                src={video.thumbnail}
                alt={video.title}
                style={{
                    width: "100%",
                    height: "180px",
                    objectFit: "cover"
                }}
            />

            <div
                style={{
                    padding: "20px"
                }}
            >

                <h3
                    style={{
                        margin: "0 0 12px 0",
                        color:
                            "var(--text-primary)",
                        fontSize: "16px"
                    }}
                >
                    {video.title}
                </h3>

                <a
                    href={`https://www.youtube.com/watch?v=${video.videoId}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                        textDecoration: "none"
                    }}
                >

                    <button
                        style={{
                            background: "var(--primary-blue)",
                            color:
                                "white",
                            border:
                                "none",
                            padding:
                                "10px 18px",
                            borderRadius:
                                "8px",
                            cursor:
                                "pointer"
                        }}
                    >
                        Watch Video
                    </button>

                </a>

            </div>

        </div>

    );
}

export default VideoCard;