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
              // {
              //   SupplierId: "S000001",
              //   SupplierName: "ABC Industries",
              //   ContractNumber: "CW1001",
              //   ContractDescription: "Supply of raw materials",
              //   ContractDate: "2025-02-15",
              // },
              // {
              //   SupplierId: "S000002",
              //   SupplierName: "XYZ Manufacturing",
              //   ContractNumber: "CW1002",
              //   ContractDescription: "Maintenance services",
              //   ContractDate: "2025-03-05",
              // },
              // {
              //   SupplierId: "S000003",
              //   SupplierName: "Global Traders",
              //   ContractNumber: "CW1003",
              //   ContractDescription: "Logistics and shipping",
              //   ContractDate: "2025-01-20",
              // },
              // {
              //   SupplierId: "S000004",
              //   SupplierName: "Tech Solutions Ltd.",
              //   ContractNumber: "CW1004",
              //   ContractDescription: "IT infrastructure support",
              //   ContractDate: "2025-02-28",
              // },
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
              // totalContractValue: oObj.totalContractValue,
              currencyExchangeRate: "",
            };
          });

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
            console.error("Error while sending requests:", error);
            MessageToast.show("Error while sending one or more requests.");
          }
        },


        _postRecordsViaOData: function (oPayload) {
          let oModel = this.getOwnerComponent().getModel();

          // Wrap OData create in a Promise
          return new Promise((resolve, reject) => {
            oModel.create("/LocalContentHeader_T", oPayload, {
              success: function (oResponse) {
                console.log("Created:", oResponse);
                resolve(oResponse);
              },
              error: function (oError) {
                console.error("Error creating entry:", oError);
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

              let aSuppliers = aResults.map(item => ({
                SupplierId: item.Supplier || "",
                SupplierName: item.VendorName || "",
                ContractNumber: item.PurchasingDoc || "",
                ContractDescription: item.ContractHeaderText || "",
                Year: sYear,
                Email: item.E_mail || "",
                Quarter: sQuarter,
                InvoiceId: item.PostedInvoiceID,
                InvoiceAmount: item.PostedInvoiceAmount,
                contractAwardDate: item.ConAwardDate,
                contractExpireDate: item.ConExpireDate,
                purchaseType: item.TypePurchase,
                bin: item.BIN,
                address: item.Address,
                totalContractValue: item.ContractValue,
                currencyExchangeRate: "",

              }));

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
              console.error("Read failed:", oError);
              MessageBox.error("Failed to fetch invoice data.");
            }.bind(this)
          });
        },

        // onSearch: function () {
        //   this.getView().setBusy(true);

        //   let oDateFrom = this.getView().byId("idDateFrom").getDateValue();
        //   let oDateTo = this.getView().byId("idDateTo").getDateValue();

        //   // ----------- VALIDATION -----------
        //   if (!oDateFrom || !oDateTo) {
        //     this.getView().setBusy(false);
        //     MessageBox.error("Please select both Reporting Period From and Reporting Period To.");
        //     return;
        //   }

        //   if (oDateFrom > oDateTo) {
        //     this.getView().setBusy(false);
        //     MessageBox.error("Reporting Period From cannot be greater than Reporting Period To.");
        //     return;
        //   }

        //   // ----------- CHECK SAME QUARTER -----------
        //   let fromQuarter = this.getQuarter(oDateFrom);
        //   let toQuarter = this.getQuarter(oDateTo);

        //   let fromYear = oDateFrom.getFullYear();
        //   let toYear = oDateTo.getFullYear();

        //   if (fromQuarter !== toQuarter || fromYear !== toYear) {
        //     this.getView().setBusy(false);
        //     MessageBox.error("Please select a date range belonging to the SAME QUARTER and SAME YEAR.");
        //     return;
        //   }

        //   let sQuarter = fromQuarter.toString().padStart(2, "0");
        //   let sYear = fromYear.toString();

        //   // ----------- CALL ACTION WITH PARAMETERS -----------
        //   let oODataModel = this.getOwnerComponent().getModel();

        //   oODataModel.callFunction("/getManualTriggerData", {
        //     method: "POST",
        //     urlParameters: {
        //       quarter: sQuarter,
        //       year: sYear
        //     },

        //     success: function (oData) {
        //       this.getView().setBusy(false);
        //       debugger;
        //       let aParsedData = JSON.parse(oData.getManualTriggerData);

        //       if (aParsedData.ErrorCode) {
        //         MessageBox.error(aParsedData.ErrorMessage);
        //         return;
        //       }

        //       let aSuppliers = aParsedData.map(item => ({
        //         SupplierId: item.supplierId || "",
        //         SupplierName: item.supplierName || "",
        //         ContractNumber: item.contractNumber || "",
        //         ContractDescription: item.contractDescription || "",
        //         ContractDate: item.reportingPeriod || "",
        //         Email: item.Email || ""
        //       }));

        //       let oJsonModel = this.getView().getModel("oModel");
        //       if (oJsonModel) {
        //         oJsonModel.setProperty("/Suppliers", aSuppliers);
        //       } else {
        //         oJsonModel = new sap.ui.model.json.JSONModel({ Suppliers: aSuppliers });
        //         this.getView().setModel(oJsonModel, "oModel");
        //       }

        //     }.bind(this),

        //     error: function (oError) {
        //       this.getView().setBusy(false);
        //       console.error("Action failed:", oError);
        //     }.bind(this)
        //   });
        // },
        getQuarter: function (date) {
          let month = date.getMonth() + 1;  // Jan = 1
          if (month >= 1 && month <= 3) return 1;
          if (month >= 4 && month <= 6) return 2;
          if (month >= 7 && month <= 9) return 3;
          if (month >= 10 && month <= 12) return 4;
        }


      }
    );
  }
);
