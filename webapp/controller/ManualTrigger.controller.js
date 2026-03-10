sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
  ],
  function (BaseController, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return BaseController.extend(
      "com.kpo.supplierreport.controller.ManualTrigger",
      {
        onInit: function () {
          // Load sample JSON data
          var oModel = new JSONModel();
          oModel.setData({
            Suppliers: [

            ],
          });

          // Set model globally for the app
          this.getView().setModel(oModel, "oModel");
        },
        onSendRequest: async function () {
          let oTable = this.getView().byId("idSupplierTable");
          let aSelectedItems = oTable.getSelectedItems();

          if (aSelectedItems.length === 0) {
            MessageToast.show("Please select at least one supplier.");
            return;
          }

          let aSuppliers = aSelectedItems.map(oItem => {
            let oObj = oItem.getBindingContext("oModel").getObject();
            return {
              contractNumber: oObj.ContractNumber,
              contractDescription: oObj.ContractDescription,
              contractSubject: oObj.ContractSubject,
              supplierId: oObj.SupplierId,
              supplierName: oObj.SupplierName,
              supplierEmail: oObj.Email,
              reportingYear: oObj.Year,
              reportingQuarter: oObj.Quarter,
              invoiceId: oObj.InvoiceId,
              invoiceAmount: oObj.InvoiceAmount,
              contractAwardDate: new Date(oObj.contractAwardDate),
              contractExpireDate: new Date(oObj.contractExpireDate),
              purchaseType: oObj.purchaseType,
              bin: oObj.bin,
              address: oObj.address,
              currencyExchangeRate: "",
              invoiceDetails: oObj.InvoiceDetails
            };
          });
          debugger
          this.getView().setBusy(true);

          try {
            // Sequentially create each record to avoid duplicate ID issue
            for (const oSupplier of aSuppliers) {
              await this._postRecordsViaOData(oSupplier);
            }

            this.getView().setBusy(false);
            MessageToast.show(`${aSuppliers.length} supplier requests sent successfully.`);
            this.getOwnerComponent().getRouter().navTo("RouteHomePage");

          } catch (error) {
            this.getView().setBusy(false);
            MessageToast.show("Error while sending one or more requests.");
          }
        },


        _postRecordsViaOData: function (oPayload) {
          let oModel = this.getOwnerComponent().getModel();

          // Wrap OData create in a Promise
          return new Promise((resolve, reject) => {
            oModel.create("/LocalContentHeader_T", oPayload, {
              success: function (oResponse) {
                resolve(oResponse);
              },
              error: function (oError) {
                reject(oError);
              }
            });
          });
        },

        onSearch: function () {
          const oView = this.getView();
          const oModel = this.getOwnerComponent().getModel("lcErpModel");
          let sQuarter = this.byId("idQuarter").getSelectedKey();
          let sYear = this.byId("idYearPicker").getValue();
          if (!sQuarter || !sYear) {
            MessageBox.error("Please select both Quarter and Year.");
            return;
          }
          let sPeriod = sQuarter + sYear;

          oView.setBusy(true);

          oModel.read("/GetVendorInvoice", {
            urlParameters: {
              "IvReportingPeriod": `'${sPeriod}'`
            },

            success: function (oData) {
              oView.setBusy(false);
              let aResults = oData.results || [];

              let aSuppliers = aResults.map(item => {

                // Parse InvoiceDetails (it is a string)
                let aInvoiceDetails = [];
                if (item.InvoiceDetails) {
                  try {
                    aInvoiceDetails = JSON.parse(item.InvoiceDetails);
                  } catch (e) {
                    console.error("Error parsing InvoiceDetails", e);
                  }
                }

                // Extract only INV_NO and REFRENCE
                let aInvoices = aInvoiceDetails.map(inv => ({
                  invoiceNumber: inv.INV_NO,
                  paperInvoiceNumber: inv.REFRENCE,
                  postedInvoiceAmount: parseFloat(inv.INV_GROSS_AMT || 0).toFixed(2)
                }));

                let totalAmountNumber = aInvoices.reduce((sum, inv) => {
                  return sum + parseFloat(inv.postedInvoiceAmount);
                }, 0);

                let totalAmount = totalAmountNumber.toFixed(2);

                return {
                  SupplierId: item.Supplier || "",
                  SupplierName: item.VendorName || "",
                  ContractNumber: item.PurchasingDoc || "",
                  ContractDescription: item.ContractHeaderText || "",
                  Year: sYear,
                  Email: item.E_mail || "",
                  Quarter: sQuarter,
                  InvoiceId: item.PostedInvoiceID,
                  InvoiceAmount: totalAmount.toString(),
                  contractAwardDate: item.ConAwardDate,
                  contractExpireDate: item.ConExpireDate,
                  ContractSubject: item.ContractSubject,
                  purchaseType: item.TypePurchase,
                  bin: item.BIN,
                  address: item.Address,
                  totalContractValue: item.ContractValue,
                  currencyExchangeRate: "",

                  InvoiceDetails: aInvoices
                };

              });

              let oJsonModel = this.getView().getModel("oModel");

              if (oJsonModel) {
                oJsonModel.setProperty("/Suppliers", aSuppliers);
              } else {
                oJsonModel = new sap.ui.model.json.JSONModel({ Suppliers: aSuppliers });
                this.getView().setModel(oJsonModel, "oModel");
              }

            }.bind(this),
            error: function (oError) {
              oView.setBusy(false);
              MessageBox.error("Failed to fetch invoice data.");
            }.bind(this)
          });
        },

      }
    );
  }
);
