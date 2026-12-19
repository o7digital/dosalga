import React from "react";
import StoreHead from "@/src/components/common/StoreHead";

const ImpuestosYArancelesPage = () => {
  return (
    <>
      <StoreHead lang="es" path="/es/taxes-and-duties" enPath="/en/taxes-and-duties"
        title="Impuestos y Aranceles de Importación | Dosalga" description="Política de Impuestos y Aranceles de Importación de Dosalga para pedidos internacionales, incluyendo entregas a Estados Unidos y México." />

      <div className="privacy-policy-section pt-120 pb-120">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="privacy-content">
                <h1 className="mb-4">Impuestos y Aranceles</h1>

                <div className="policy-section mt-5">
                  <h2>Impuestos y Aranceles de Importación</h2>
                  <p>
                    Dosalga opera como un minorista internacional en línea. Todos los productos se envían directamente desde socios
                    internacionales de cumplimiento.
                  </p>
                  <p>
                    Dependiendo del país de destino, los pedidos pueden estar sujetos a aranceles de importación, cargos aduanales o
                    impuestos locales como el IVA. Estos cargos no están incluidos en el precio del producto, salvo indicación
                    expresa, y son responsabilidad exclusiva del cliente.
                  </p>
                  <p>Dosalga no tiene control sobre estos cargos ni puede prever su importe.</p>
                </div>

                <div className="policy-section mt-5">
                  <h2>Pedidos a Estados Unidos</h2>
                  <p>
                    Los pedidos enviados a Estados Unidos no están sujetos al impuesto sobre las ventas (Sales Tax), salvo que la ley
                    disponga lo contrario. Dosalga no opera oficinas físicas, almacenes ni inventario dentro de los Estados Unidos.
                  </p>
                </div>

                <div className="policy-section mt-5">
                  <h2>Pedidos a México</h2>
                  <p>
                    Los pedidos entregados en México pueden estar sujetos a impuestos de importación o IVA aplicados por las
                    autoridades aduaneras o los transportistas al momento de la entrega. Estos cargos deben ser cubiertos por el
                    cliente.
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

export default ImpuestosYArancelesPage;
