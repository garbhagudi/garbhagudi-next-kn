import React from "react";
import graphcms from "lib/graphcms";
import { RichText } from "@graphcms/rich-text-react-renderer";
import Head from "next/head";
import BreadCrumbs from "components/breadcrumbs";
import Share from "components/share";

// Helper function to retry requests with exponential backoff
const retryRequest = async (requestFn, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error) {
      const isRateLimit = error?.response?.status === 429 || 
                         error?.message?.includes('429') ||
                         error?.message?.includes('Too Many Requests');
      
      if (isRateLimit && i < maxRetries - 1) {
        const waitTime = delay * Math.pow(2, i); // Exponential backoff
        console.warn(`Rate limit hit, retrying in ${waitTime}ms... (attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      throw error;
    }
  }
};

export const getStaticProps = async ({ params }) => {
  try {
    const { director } = await retryRequest(async () => {
      return await graphcms.request(
        `
        query ($slug: String!) {
          director(where: { slug: $slug }) {
            id
            name
            details
            link
            slug
            image {
              url
            }
            bio {
              raw
            }
          }
        }
      `,
        {
          slug: params.slug,
        }
      );
    });
    
    if (!director) {
      return {
        notFound: true,
        revalidate: 180,
      };
    }
    
    return {
      props: {
        director,
      },
      revalidate: 3600, // Revalidate every hour (ISR)
    };
  } catch (error) {
    console.error(`Error fetching director ${params.slug}:`, error);
    return {
      notFound: true,
      revalidate: 180,
    };
  }
};

export const getStaticPaths = async () => {
  try {
    const { directors } = await retryRequest(async () => {
      return await graphcms.request(
        `
          query{
            directors {
              name
              slug
            }
          }
        `
      );
    });
    
    return {
      paths: directors.map(({ slug }) => ({ params: { slug } })),
      fallback: "blocking", // Generate pages on-demand to avoid rate limits
    };
  } catch (error) {
    console.warn("Error fetching director paths, using blocking fallback:", error);
    return {
      paths: [],
      fallback: "blocking", // Fallback to on-demand generation if initial fetch fails
    };
  }
};

const ExecutiveTeam = ({ director }) => {
  if (!director) {
    return null;
  }
  
  return (
  <div>
    <Head>
      {/* Primary Tags */}

      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{`${director.name} | ಗರ್ಭಗುಡಿ ಐವಿಎಫ್ ಕೇಂದ್ರ`}</title>
      <meta
        name="title"
        content={`${director.name} | ಗರ್ಭಗುಡಿ ಐವಿಎಫ್ ಕೇಂದ್ರ`}
      />
      <meta
        name="description"
        content={director?.bio?.raw?.children?.slice(0, 180)}
      />

      {/* Open Graph / Facebook */}

      <meta
        property="og:title"
        content={`${director.name} | ಗರ್ಭಗುಡಿ ಐವಿಎಫ್ ಕೇಂದ್ರ`}
      />
      <meta property="og:site_name" content="GarbhaGudi IVF Centre" />
      <meta property="og:url" content="https://garbhagudi.com" />
      <meta
        property="og:description"
        content={director?.bio?.raw?.children?.slice(0, 180)}
      />
      <meta property="og:type" content="website" />
      <meta
        property="og:image"
        content="https://ap-south-1.graphassets.com/ATvkR6mxuRke4HGT9LQrhz/cms8v87rf57ny07plvgs5r62x"
      />

      {/* Twitter*/}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@garbhagudiivf" />
      <meta
        name="twitter:title"
        content={`${director.name} | ಗರ್ಭಗುಡಿ ಐವಿಎಫ್ ಕೇಂದ್ರ`}
      />
      <meta
        name="twitter:description"
        content={director?.bio?.raw?.children?.slice(0, 180)}
      />
      <meta
        name="twitter:image"
        content="https://ap-south-1.graphassets.com/ATvkR6mxuRke4HGT9LQrhz/cms8v87rf57ny07plvgs5r62x"
      />
    </Head>

    <BreadCrumbs
      text1="About"
      link1="/about/overview"
      text2="Executive Team"
      link2="/about/overview"
      text3={director?.name}
      link3="#"
      link4={""}
      text4={""}
    />
    <section className="text-gray-600 body-font">
      <div className="md:px-5 py-24 mx-auto flex flex-col">
        <div className="lg:w-4/6 mx-auto">
          <div className="rounded-lg h-56 md:h-96 overflow-hidden">
            <img
              alt="content"
              className="object-cover h-full w-full"
              src="https://ap-south-1.graphassets.com/ATvkR6mxuRke4HGT9LQrhz/cms8in1co3plm07pltvxsmg5z"
            />
          </div>
          <div className="flex flex-col sm:flex-row mt-10">
            <div className="sm:w-1/3 text-center sm:pr-8 sm:py-8">
              <div className="w-72 md:w-64 rounded-full inline-flex items-center justify-center bg-gray-200 text-gray-400">
                <img
                  src={director?.image?.url}
                  alt={director?.name}
                  className="rounded-full"
                />
              </div>
              <div className="flex flex-col items-center text-center justify-center">
                <h2 className="title-font mt-4 text-gray-900 text-2xl font-semibold font-heading">
                  {director?.name}
                </h2>
                <div className="w-12 h-1 bg-brandPink rounded mt-2 mb-4 "></div>
                <p className="text-base font-content">{director?.details}</p>
                <button className="px-4 py-2 pt-3 mt-6 bg-brandPink2 text-white font-semibold font-content rounded-md">
                  <a href={`/fertility-experts/${director?.slug}`}>ಸಂಪರ್ಕಿಸಿ</a>
                </button>
              </div>
            </div>
            <div className="sm:w-2/3 sm:pl-8 sm:py-8 sm:border-l border-gray-200 sm:border-t-0 border-t mt-4 pt-4 sm:mt-0 sm:text-left px-5">
              <div className="leading-relaxed text-lg mb-4 text-brandDark">
                <RichText content={director?.bio?.raw?.children} />
              </div>
            </div>
          </div>
        </div>
        <Share pinmedia={director?.image?.url} />
      </div>
    </section>
  </div>
  );
};

export default ExecutiveTeam;
