sap.ui.define(
  [
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/export/Spreadsheet",
    "../model/PurchasedGWS",
    "../model/LCCalculation",
    "../model/ContractorEmployees",
    "../model/KPOEmployeesWKO",
    "../model/RoKCitizen",
    "../model/LocalContentHeader",
  ],
  function (
    Controller,
    JSONModel,
    MessageToast,
    MessageBox,
    Spreadsheet,
    PurchasedGWS,
    LCCalculation,
    ContractorEmployees,
    KPOEmployeesWKO,
    RoKCitizen,
    LocalContentHeader
  ) {
    "use strict";

    return Controller.extend(
      "com.kpo.supplierreport.controller.CreateUpdateLC",
      {
        onInit: function () {
          this.getRouter()
            .getRoute("CreateLC")
            .attachMatched(this._onCreateRouterMatched, this);
          this.getRouter()
            .getRoute("UpdateLC")
            .attachMatched(this._onUpdateRouterMatched, this);
          this.getRouter()
            .getRoute("DisplayLC")
            .attachMatched(this._onDisplayRouterMatched, this);
        },
        _initializeLocalModels: function () {
          let LocalContentHeaderModel = new JSONModel(new LocalContentHeader());
          this.getView().setModel(
            LocalContentHeaderModel,
            "LocalContentHeaderModel"
          );
          let PurchasedGoodsWorksServiceModel = new JSONModel([new PurchasedGWS()]);
          this.getView().setModel(
            PurchasedGoodsWorksServiceModel,
            "PurchasedGoodsWorksServiceModel"
          );
          let ContractorEmployeesModel = new JSONModel([new ContractorEmployees()]);
          this.getView().setModel(
            ContractorEmployeesModel,
            "ContractorEmployeesModel"
          );

          let KPOEmployeesWKOModel = new JSONModel([new KPOEmployeesWKO()]);
          this.getView().setModel(KPOEmployeesWKOModel, "KPOEmployeesWKOModel");
          let ROKCitizenModel = new JSONModel([new RoKCitizen()]);
          this.getView().setModel(ROKCitizenModel, "ROKCitizenModel");
          let LCCalculationModel = new JSONModel([new LCCalculation()]);
          this.getView().setModel(LCCalculationModel, "LCCalculationModel");
        },
        fetchRecordsForAllReportBasedOnID: function (sObjectId) {
          var oModel = this.getOwnerComponent().getModel(); // ODataModel v2

          let LocalContentHeaderModel = this.getView().getModel("LocalContentHeaderModel");
          let PurchasedGoodsWorksServiceModel = this.getView().getModel("PurchasedGoodsWorksServiceModel");
          let ContractorEmployeesModel = this.getView().getModel("ContractorEmployeesModel");
          let KPOEmployeesWKOModel = this.getView().getModel("KPOEmployeesWKOModel");
          let ROKCitizenModel = this.getView().getModel("ROKCitizenModel");
          let LCCalculationModel = this.getView().getModel("LCCalculationModel");

          var sPath = "/LocalContentHeader_T('" + sObjectId + "')";
          oModel.read(sPath, {
            urlParameters: {
              $expand: [
                "purchasedGWS",
                "lcCalculation",
                "rokCitizen",
                "contractorEmployees",
                "kpoEmployeesWKO"
              ].join(","),
            },
            success: function (oData) {
              // Set Header
              LocalContentHeaderModel.setData(new LocalContentHeader(oData));

              // Purchased GWS
              let aPurchasedGWS = (oData.purchasedGWS && oData.purchasedGWS.results)
                ? oData.purchasedGWS.results.map(oItem => new PurchasedGWS(oItem))
                : [];
              PurchasedGoodsWorksServiceModel.setData(aPurchasedGWS);

              // Contractor Employees
              let aContractorEmployees = (oData.contractorEmployees && oData.contractorEmployees.results)
                ? oData.contractorEmployees.results.map(oItem => new ContractorEmployees(oItem))
                : [];
              ContractorEmployeesModel.setData(aContractorEmployees);

              // KPO Employees WKO
              let aKPOEmployees = (oData.kpoEmployeesWKO && oData.kpoEmployeesWKO.results)
                ? oData.kpoEmployeesWKO.results.map(oItem => new KPOEmployeesWKO(oItem))
                : [];
              KPOEmployeesWKOModel.setData(aKPOEmployees);

              // ROK Citizen
              let aROKCitizens = (oData.rokCitizen && oData.rokCitizen.results)
                ? oData.rokCitizen.results.map(oItem => new RoKCitizen(oItem))
                : [];
              ROKCitizenModel.setData(aROKCitizens);

              // LC Calculation
              let aLCCalculations = (oData.lcCalculation && oData.lcCalculation.results)
                ? oData.lcCalculation.results.map(oItem => new LCCalculation(oItem))
                : [];
              LCCalculationModel.setData(aLCCalculations);

            }.bind(this),
            error: function (oError) {
              console.error("Error fetching expanded report data", oError);
            },
          });
        },
        _onCreateRouterMatched: function (oEvent) {

        },
        _onUpdateRouterMatched: function (oEvent) {
          this._initializeLocalModels();
          var sObjectId = oEvent.getParameter("arguments").param1;
          this.fetchRecordsForAllReportBasedOnID(sObjectId);
        },
        _onDisplayRouterMatched: function (oEvent) {
          var sObjectId = oEvent.getParameter("arguments").param1;
          this.fetchRecordsForAllReportBasedOnID(sObjectId);
        },
        onAddRowForPurchasedGWS: function () {
          this._addRowToModel("PurchasedGoodsWorksServiceModel", PurchasedGWS);
        },

        onAddContractorReportT: function () {
          this._addRowToModel("ContractorEmployeesModel", ContractorEmployees);
        },

        onAddEmployeeInWKOT: function () {
          this._addRowToModel("KPOEmployeesWKOModel", KPOEmployeesWKO);
        },

        onAddRokCtznEmployee: function () {
          this._addRowToModel("ROKCitizenModel", RoKCitizen);
        },

        onAddLCCalculation: function () {
          this._addRowToModel("LCCalculationModel", LCCalculation);
        },
        /**
         * Generic helper to add a new row into any JSONModel that holds an array
         * @param {string} sModelName - The name of the JSONModel on the view
         * @param {function} ConstructorFn - The constructor function for the new row object
         */
        _addRowToModel: function (sModelName, ConstructorFn) {
          let oModel = this.getView().getModel(sModelName);
          if (!oModel) {
            console.error("Model not found:", sModelName);
            return;
          }

          let aRecords = oModel.getData();

          // Always ensure it's an array
          if (!Array.isArray(aRecords)) {
            aRecords = [];
          }

          // Create and push new row
          let oNewRecord = new ConstructorFn();
          aRecords.push(oNewRecord);

          // Update model
          oModel.setData(aRecords);
          oModel.refresh();
        },

        onDeleteRowForPurchasedGWS: function () {
          let oTable = this.byId("purchasedGoodsWorksServiceTable");
          let oSelectedIndices = oTable.getSelectedIndices();

          if (oSelectedIndices.length === 0) {
            MessageToast.show("Please select a row to delete.");
            return;
          }

          let oModel = this.getView().getModel("PurchasedGoodsWorksServiceModel");
          let aRecords = oModel.getData();

          MessageBox.confirm("Are you sure you want to delete selected rows?", {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: (sAction) => {
              if (sAction === MessageBox.Action.OK) {
                let oODataModel = this.getView().getModel(); // default OData model

                // Delete in reverse order to avoid index shift
                for (let i = oSelectedIndices.length - 1; i >= 0; i--) {
                  let iIndex = oSelectedIndices[i];
                  let oRowData = aRecords[iIndex];

                  if (oRowData.ID && oRowData.parentKey_ID) {
                    let sPath =
                      "/PurchasedGoodsWorksService_T(ID=guid'" +
                      oRowData.ID +
                      "',parentKey_ID='" +
                      oRowData.parentKey_ID +
                      "')";

                    oODataModel.remove(sPath, {
                      success: () => {
                      },
                      error: () => {
                      },
                    });
                  }

                  // Always remove from local JSON model
                  aRecords.splice(iIndex, 1);
                }

                // Update JSON model after deletion
                oModel.setData(aRecords);
                oModel.refresh();
                oTable.clearSelection();
                MessageBox.success("Selected item(s) deleted successfully.");
              }
            },
          });
        },
        onDeleteContractorReportT: function () {
          let oTable = this.byId("idcontractortable");
          let oSelectedIndices = oTable.getSelectedIndices();

          if (oSelectedIndices.length === 0) {
            MessageToast.show("Please select a row to delete.");
            return;
          }

          let oModel = this.getView().getModel("ContractorEmployeesModel");
          let aRecords = oModel.getData();

          MessageBox.confirm("Are you sure you want to delete selected rows?", {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: (sAction) => {
              if (sAction === MessageBox.Action.OK) {
                let oODataModel = this.getView().getModel();

                // Delete in reverse order to avoid index shift
                for (let i = oSelectedIndices.length - 1; i >= 0; i--) {
                  let iIndex = oSelectedIndices[i];
                  let oRowData = aRecords[iIndex];

                  if (oRowData.ID && oRowData.parentKey_ID) {
                    let sPath =
                      "/ContractorEmployees_T(ID=guid'" +
                      oRowData.ID +
                      "',parentKey_ID='" +
                      oRowData.parentKey_ID +
                      "')";

                    oODataModel.remove(sPath, {
                      success: () => {
                      },
                      error: () => {
                      },
                    });
                  }

                  // Always remove from local JSON model
                  aRecords.splice(iIndex, 1);
                }

                // Update JSON model after deletion
                oModel.setData(aRecords);
                oModel.refresh();
                oTable.clearSelection();
                MessageBox.success("Selected item(s) deleted successfully.");
              }
            },
          });
        },
        onDeleteRokctnemployee: function () {
          let oTable = this.byId("idRokctznemployeetable");
          let oSelectedIndices = oTable.getSelectedIndices();

          if (oSelectedIndices.length === 0) {
            MessageToast.show("Please select a row to delete.");
            return;
          }

          let oModel = this.getView().getModel("ROKCitizenModel");
          let aRecords = oModel.getData();

          MessageBox.confirm("Are you sure you want to delete selected rows?", {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: (sAction) => {
              if (sAction === MessageBox.Action.OK) {
                let oODataModel = this.getView().getModel();

                // Delete in reverse order to avoid index shift
                for (let i = oSelectedIndices.length - 1; i >= 0; i--) {
                  let iIndex = oSelectedIndices[i];
                  let oRowData = aRecords[iIndex];

                  if (oRowData.ID && oRowData.parentKey_ID) {
                    let sPath =
                      "/ROKCitizen_T(ID=guid'" +
                      oRowData.ID +
                      "',parentKey_ID='" +
                      oRowData.parentKey_ID +
                      "')";

                    oODataModel.remove(sPath, {
                      success: () => {
                      },
                      error: () => {
                      },
                    });
                  }

                  // Always remove from local JSON model
                  aRecords.splice(iIndex, 1);
                }

                // Update JSON model after deletion
                oModel.setData(aRecords);
                oModel.refresh();
                oTable.clearSelection();
                MessageBox.success("Selected item(s) deleted successfully.");
              }
            },
          });
        },
        onDeleteEmployeeInWKOT: function () {
          let oTable = this.byId("idEmployeeInWKOTtable");
          let oSelectedIndices = oTable.getSelectedIndices();

          if (oSelectedIndices.length === 0) {
            MessageToast.show("Please select a row to delete.");
            return;
          }

          let oModel = this.getView().getModel("KPOEmployeesWKOModel");
          let aRecords = oModel.getData();

          MessageBox.confirm("Are you sure you want to delete selected rows?", {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: (sAction) => {
              if (sAction === MessageBox.Action.OK) {
                let oODataModel = this.getView().getModel();

                // Delete in reverse order to avoid index shift
                for (let i = oSelectedIndices.length - 1; i >= 0; i--) {
                  let iIndex = oSelectedIndices[i];
                  let oRowData = aRecords[iIndex];

                  if (oRowData.ID && oRowData.parentKey_ID) {
                    let sPath =
                      "/KPOEmployeesWKO_T(ID=guid'" +
                      oRowData.ID +
                      "',parentKey_ID='" +
                      oRowData.parentKey_ID +
                      "')";

                    oODataModel.remove(sPath, {
                      success: () => {
                      },
                      error: () => {
                      },
                    });
                  }

                  // Always remove from local JSON model
                  aRecords.splice(iIndex, 1);
                }

                // Update JSON model after deletion
                oModel.setData(aRecords);
                oModel.refresh();
                oTable.clearSelection();
                MessageBox.success("Selected item(s) deleted successfully.");
              }
            },
          });
        },
        onSavePurchasedGWS: function () {
          let oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oChildModel = oView.getModel("PurchasedGoodsWorksServiceModel");

          let oParentData = oParentModel.getData();
          let aChildRecords = oChildModel.getData() || [];

          if (!oParentData || !oParentData.ID) {
            MessageToast.show("Parent LocalContentHeader must be created first.");
            return;
          }

          oODataModel.setUseBatch(true);

          function toDecimalString(val, precision, fieldName) {
            const fallback = precision === 2 ? "0.00" : "0.000";

            if (val === null || val === undefined || val === "") return fallback;
            if (typeof val === "number") {
              if (!Number.isFinite(val)) throw new Error(`Invalid number in field: ${fieldName}`);
              return val.toFixed(precision);
            }
            if (typeof val === "string") {
              let cleaned = val.replace(/,/g, "").trim();
              let num = parseFloat(cleaned);
              if (Number.isFinite(num)) return num.toFixed(precision);
              throw new Error(`Invalid decimal format in field: ${fieldName}`);
            }
            let num = Number(val);
            if (Number.isFinite(num)) return num.toFixed(precision);
            throw new Error(`Invalid value in field: ${fieldName}`);
          }

          function toIsoDateString(val, fieldName) {
            if (!val && val !== 0) return null;
            if (val instanceof Date) {
              if (isNaN(val.getTime())) throw new Error(`Invalid date in field: ${fieldName}`);
              return val.toISOString();
            }
            if (typeof val === "string") {
              const parsed = new Date(val);
              if (!isNaN(parsed.getTime())) return parsed.toISOString();
              throw new Error(`Invalid date string in field: ${fieldName}`);
            }
            if (typeof val === "number") {
              const d = new Date(val);
              if (!isNaN(d.getTime())) return d.toISOString();
              throw new Error(`Invalid numeric date in field: ${fieldName}`);
            }
            throw new Error(`Unsupported date type in field: ${fieldName}`);
          }

          function normalizeRecord(oChild) {
            const oNormalized = Object.assign({}, oChild);

            const decimalMap = {
              totalContractValue: 3,
              procurementScopeVolume: 3,
              actualProcurementAmount: 3,
              localContentGoods: 2,
              localContentServices: 2
            };

            Object.keys(decimalMap).forEach(function (field) {
              oNormalized[field] = toDecimalString(oChild[field], decimalMap[field], field);
            });

            const dateFields = ["contractAwardDate", "contractExpiryDate", "ctKzCertificateDate"];
            dateFields.forEach(function (field) {
              oNormalized[field] = toIsoDateString(oChild[field], field);
            });

            oNormalized.parentKey_ID = oChild.parentKey_ID || oParentData.ID;
            return oNormalized;
          }

          try {
            for (let index = 0; index < aChildRecords.length; index++) {
              let oChild = aChildRecords[index];
              oChild.parentKey_ID = oParentData.ID;

              let oPayload = normalizeRecord(oChild);

              if (!oChild.ID) {
                oODataModel.create("/PurchasedGoodsWorksService_T", oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child created"); },
                  error: function (err) { throw new Error(err.message || "Error creating child"); }
                });
              } else {
                let sPath =
                  "/PurchasedGoodsWorksService_T(ID=guid'" +
                  oChild.ID +
                  "',parentKey_ID='" +
                  oChild.parentKey_ID +
                  "')";
                oODataModel.update(sPath, oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child updated:", sPath); },
                  error: function (err) { throw new Error(err.message || "Error updating child"); }
                });
              }
            }
          } catch (e) {
            MessageToast.show("Save failed: " + e.message);
            console.error(e);
            return; // stop before submitChanges
          }

          oODataModel.submitChanges({
            groupId: "batchSave",
            success: function () {
              MessageToast.show("Records saved successfully.");
              oParentModel.refresh(true);
              oChildModel.refresh(true);
            },
            error: function (err) {
              MessageToast.show("Error saving data.");
              console.error(err);
            },
          });
        },
        onSaveContractorReportT: function () {
          let oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oChildModel = oView.getModel("ContractorEmployeesModel");

          let oParentData = oParentModel.getData();
          let aChildRecords = oChildModel.getData() || [];

          if (!oParentData || !oParentData.ID) {
            MessageToast.show("Parent LocalContentHeader must be created first.");
            return;
          }

          // Enable batching
          oODataModel.setUseBatch(true);

          try {
            for (let index = 0; index < aChildRecords.length; index++) {
              let oChild = aChildRecords[index];
              oChild.parentKey_ID = oParentData.ID;

              // Since all fields are strings, just clone payload
              let oPayload = Object.assign({}, oChild);

              if (!oChild.ID) {
                // --- Create new child row ---
                oODataModel.create("/ContractorEmployees_T", oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child created"); },
                  error: function (err) { throw new Error(err.message || "Error creating child"); }
                });
              } else {
                // --- Update existing child row ---
                let sPath =
                  "/ContractorEmployees_T(ID=guid'" +
                  oChild.ID +
                  "',parentKey_ID='" +
                  oChild.parentKey_ID +
                  "')";
                oODataModel.update(sPath, oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child updated:", sPath); },
                  error: function (err) { throw new Error(err.message || "Error updating child"); }
                });
              }
            }
          } catch (e) {
            MessageToast.show("Save failed: " + e.message);
            console.error(e);
            return;
          }

          // --- Submit all in ONE $batch ---
          oODataModel.submitChanges({
            groupId: "batchSave",
            success: function () {
              MessageToast.show("Records saved successfully.");
              oParentModel.refresh(true);
              oChildModel.refresh(true);
            },
            error: function (err) {
              MessageToast.show("Error saving data.");
              console.error(err);
            },
          });
        },
        onSaveRokctnemployee: function () {
          let oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oChildModel = oView.getModel("ROKCitizenModel");

          let oParentData = oParentModel.getData();
          let aChildRecords = oChildModel.getData() || [];

          if (!oParentData || !oParentData.ID) {
            MessageToast.show("Parent LocalContentHeader must be created first.");
            return;
          }

          // Enable batching
          oODataModel.setUseBatch(true);

          function toDecimalString(val, precision, fieldName) {
            const fallback = precision === 2 ? "0.00" : "0.000";

            if (val === null || val === undefined || val === "") return fallback;
            if (typeof val === "number") {
              if (!Number.isFinite(val)) throw new Error(`Invalid number in field: ${fieldName}`);
              return val.toFixed(precision);
            }
            if (typeof val === "string") {
              let cleaned = val.replace(/,/g, "").trim();
              let num = parseFloat(cleaned);
              if (Number.isFinite(num)) return num.toFixed(precision);
              throw new Error(`Invalid decimal format in field: ${fieldName}`);
            }
            let num = Number(val);
            if (Number.isFinite(num)) return num.toFixed(precision);
            throw new Error(`Invalid value in field: ${fieldName}`);
          }

          function normalizeRecord(oChild) {
            const oNormalized = Object.assign({}, oChild);

            // Normalize only the 2 decimal fields
            oNormalized.totalPayrollPercent = toDecimalString(oChild.totalPayrollPercent, 2, "totalPayrollPercent");
            oNormalized.kazakhCitizenPayrollPercent = toDecimalString(oChild.kazakhCitizenPayrollPercent, 2, "kazakhCitizenPayrollPercent");

            // Always set parent key
            oNormalized.parentKey_ID = oChild.parentKey_ID || oParentData.ID;

            return oNormalized;
          }

          try {
            for (let index = 0; index < aChildRecords.length; index++) {
              let oChild = aChildRecords[index];
              oChild.parentKey_ID = oParentData.ID;

              let oPayload = normalizeRecord(oChild);

              if (!oChild.ID) {
                // --- Create new ---
                oODataModel.create("/ROKCitizen_T", oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child created"); },
                  error: function (err) { throw new Error(err.message || "Error creating child"); }
                });
              } else {
                // --- Update existing ---
                let sPath =
                  "/ROKCitizen_T(ID=guid'" +
                  oChild.ID +
                  "',parentKey_ID='" +
                  oChild.parentKey_ID +
                  "')";
                oODataModel.update(sPath, oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child updated:", sPath); },
                  error: function (err) { throw new Error(err.message || "Error updating child"); }
                });
              }
            }
          } catch (e) {
            MessageToast.show("Save failed: " + e.message);
            console.error(e);
            return;
          }

          // --- Submit all in one batch ---
          oODataModel.submitChanges({
            groupId: "batchSave",
            success: function () {
              MessageToast.show("Records saved successfully.");
              oParentModel.refresh(true);
              oChildModel.refresh(true);
            },
            error: function (err) {
              MessageToast.show("Error saving data.");
              console.error(err);
            },
          });
        },
        onSaveEmployeeInWKOT: function () {
          let oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oChildModel = oView.getModel("KPOEmployeesWKOModel");

          let oParentData = oParentModel.getData();
          let aChildRecords = oChildModel.getData() || [];

          if (!oParentData || !oParentData.ID) {
            MessageToast.show("Parent LocalContentHeader must be created first.");
            return;
          }

          // Enable batching
          oODataModel.setUseBatch(true);

          function normalizeRecord(oChild) {
            return {
              ID: oChild.ID || null,
              parentKey_ID: oChild.parentKey_ID || oParentData.ID,
              contractorName: oChild.contractorName || "",
              totalEmployees: parseInt(oChild.totalEmployees, 10) || 0,
              rokCitizenEmployeesWKO: parseInt(oChild.rokCitizenEmployeesWKO, 10) || 0,
              foreignEmployeesWKO: parseInt(oChild.foreignEmployeesWKO, 10) || 0,
              createdAt: oChild.createdAt || null,
              createdBy: oChild.createdBy || "",
              modifiedAt: oChild.modifiedAt || null,
              modifiedBy: oChild.modifiedBy || ""
            };
          }

          try {
            for (let index = 0; index < aChildRecords.length; index++) {
              let oChild = aChildRecords[index];
              oChild.parentKey_ID = oParentData.ID;

              let oPayload = normalizeRecord(oChild);

              if (!oChild.ID) {
                // --- Create new child row ---
                oODataModel.create("/KPOEmployeesWKO_T", oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child created"); },
                  error: function (err) { throw new Error(err.message || "Error creating child"); }
                });
              } else {
                // --- Update existing child row ---
                let sPath =
                  "/KPOEmployeesWKO_T(ID=guid'" +
                  oChild.ID +
                  "',parentKey_ID='" +
                  oChild.parentKey_ID +
                  "')";
                oODataModel.update(sPath, oPayload, {
                  groupId: "batchSave",
                  success: function () { console.log("Child updated:", sPath); },
                  error: function (err) { throw new Error(err.message || "Error updating child"); }
                });
              }
            }
          } catch (e) {
            MessageToast.show("Save failed: " + e.message);
            console.error(e);
            return;
          }

          // --- Submit all in ONE $batch ---
          oODataModel.submitChanges({
            groupId: "batchSave",
            success: function () {
              MessageToast.show("Records saved successfully.");
              oParentModel.refresh(true);
              oChildModel.refresh(true);
            },
            error: function (err) {
              MessageToast.show("Error saving data.");
              console.error(err);
            },
          });
        }

      }
    );
  }
);
