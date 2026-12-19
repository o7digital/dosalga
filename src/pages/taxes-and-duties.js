import React from "react";
import StoreHead from "@/src/components/common/StoreHead";

const TaxesAndDutiesPage = () => {
  return (
    <>
      <StoreHead lang="en" path="/es/taxes-and-duties" enPath="/en/taxes-and-duties"
        title="Taxes &amp; Duties | Dosalga" description="Taxes & Import Duties policy for Dosalga orders, including potential customs fees, VAT, and details for United States and Mexico deliveries." />

      <div className="privacy-policy-section pt-120 pb-120">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="privacy-content">
                <h1 className="mb-4">Taxes &amp; Duties</h1>

                <div className="policy-section mt-5">
                  <h2>Taxes &amp; Import Duties</h2>
                  <p>
                    Dosalga operates as an international online retailer. All products are shipped directly from international
                    fulfillment partners.
                  </p>
                  <p>
                    Depending on the destination country, orders may be subject to import duties, customs fees, or local taxes such
                    as VAT. These charges are not included in the product price unless explicitly stated and are the sole
                    responsibility of the customer.
                  </p>
                  <p>Dosalga has no control over these charges and cannot predict their amount.</p>
                </div>

                <div className="policy-section mt-5">
                  <h2>United States Orders</h2>
                  <p>
                    Orders shipped to the United States are not subject to U.S. sales tax unless otherwise required by law. Dosalga
                    does not operate offices, warehouses, or inventory within the United States.
                  </p>
                </div>

                <div className="policy-section mt-5">
                  <h2>Mexico Orders</h2>
                  <p>
                    Orders delivered to Mexico may be subject to import taxes or VAT assessed by customs authorities or carriers upon
                    delivery. These charges are payable by the customer.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TaxesAndDutiesPage;
