import React from "react";

function RecommendedResources() {

    const resources = [

        {
            title: "Postpartum Care Recommendations",
            description:
                "WHO recommendations for maternal and newborn care during the postnatal period.",
            url:
                "https://www.who.int/publications/i/item/9789240045989"
        },

        {
            title: "Breastfeeding Guidelines",
            description:
                "WHO guidance on breastfeeding practices for mothers and newborns.",
            url:
                "https://www.who.int/health-topics/breastfeeding"
        },

        {
            title: "Maternal Mental Health",
            description:
                "Learn about maternal mental health and emotional well-being after childbirth.",
            url:
                "https://www.who.int/teams/mental-health-and-substance-use/promotion-prevention/maternal-mental-health"
        },

        {
            title: "Healthy Diet",
            description:
                "WHO healthy diet recommendations to support recovery and breastfeeding.",
            url:
                "https://www.who.int/news-room/fact-sheets/detail/healthy-diet"
        },

        {
            title: "Maternal Health",
            description:
                "General WHO resources on maternal health and postpartum support.",
            url:
                "https://www.who.int/health-topics/maternal-health"
        },

        {
            title: "Physical Activity",
            description:
                "WHO recommendations on physical activity during and after pregnancy.",
            url:
                "https://www.who.int/publications/i/item/9789240015128"
        }
    ];

    return (

        <div
            style={{
                background:
                    "var(--bg-surface)",
                border:
                    "1px solid var(--border-light)",
                borderRadius:
                    "12px",
                padding:
                    "30px"
            }}
        >

            <h2
                style={{
                    marginTop: 0,
                    marginBottom: "8px"
                }}
            >
                WHO Recommended Resources
            </h2>

            <p
                style={{
                    color:
                        "var(--text-secondary)",
                    marginBottom:
                        "24px"
                }}
            >
                Trusted educational materials from the World Health Organization.
            </p>

            <div
                style={{
                    display:
                        "flex",
                    flexDirection:
                        "column",
                    gap:
                        "16px"
                }}
            >

                {resources.map(
                    (
                        resource
                    ) => (

                        <div
                            key={
                                resource.title
                            }

                            style={{
                                padding:
                                    "20px",
                                border:
                                    "1px solid var(--border-light)",
                                borderRadius:
                                    "10px",
                                display:
                                    "flex",
                                justifyContent:
                                    "space-between",
                                alignItems:
                                    "center",
                                gap:
                                    "20px"
                            }}
                        >

                            <div>

                                <h3
                                    style={{
                                        margin:
                                            "0 0 8px 0",
                                        fontSize:
                                            "16px"
                                    }}
                                >
                                    {
                                        resource.title
                                    }
                                </h3>

                                <p
                                    style={{
                                        margin: 0,
                                        color:
                                            "var(--text-secondary)",
                                        lineHeight:
                                            "1.6"
                                    }}
                                >
                                    {
                                        resource.description
                                    }
                                </p>

                            </div>

                            <a
                                href={
                                    resource.url
                                }

                                target="_blank"

                                rel="noreferrer"
                            >

                                <button
                                    style={{
                                        background:
                                            "var(--primary-blue)",
                                        color:
                                            "white",
                                        border:
                                            "none",
                                        padding:
                                            "10px 16px",
                                        borderRadius:
                                            "8px",
                                        cursor:
                                            "pointer",
                                        whiteSpace:
                                            "nowrap"
                                    }}
                                >
                                    Open
                                </button>

                            </a>

                        </div>

                    )
                )}

            </div>

        </div>
    );
}

export default RecommendedResources;