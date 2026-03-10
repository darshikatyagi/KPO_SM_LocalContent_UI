sap.ui.define(
  [
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/ws/WebSocket",
    "sap/ui/export/Spreadsheet",
    "../model/PurchasedGWS",
    "../model/LCCalculation",
    "../model/InvoiceDetails",
    "../model/ContractorEmployees",
    "../model/KPOEmployeesWKO",
    "../model/RoKCitizen",
    "../model/LocalContentHeader",
    "../model/Attachments",
    "sap/ui/core/Fragment",
    "sap/m/StandardListItem",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
  ],
  function (
    Controller,
    JSONModel,
    MessageToast,
    MessageBox,
    WebSocket,
    Spreadsheet,
    PurchasedGWS,
    LCCalculation,
    InvoiceDetails,
    ContractorEmployees,
    KPOEmployeesWKO,
    RoKCitizen,
    LocalContentHeader,
    Attachments,
    Fragment,
    StandardListItem,
    Filter,
    FilterOperator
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
          this._callSecurityRolesAction();
        },
        _callSecurityRolesAction: function () {
          let oModel = this.getOwnerComponent().getModel();
          oModel.callFunction("/securityAction", {
            method: "POST",
            success: function (oData) {
              console.log("Security roles data", oData)
              let securityRoles = JSON.parse(oData.securityAction)
              if (
                securityRoles.Create === true
              ) {
                this.getView().getModel("appModel").setProperty("/Mode", "Display")
              }
              else {
                this.getView().getModel("appModel").setProperty("/Mode", "Edit")
              }
            }.bind(this),
            error: function (oError) {
              console.error("Action call failed:", oError);
            }
          });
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

          let InvoiceDetailsModel = new JSONModel([new InvoiceDetails()]);
          this.getView().setModel(InvoiceDetailsModel, "InvoiceDetailsModel");
          let AttachmentsModel = new JSONModel([new Attachments()]);
          this.getView().setModel(AttachmentsModel, "AttachmentsModel");
        },
        fetchRecordsForAllReportBasedOnID: function (sObjectId) {
          var oModel = this.getOwnerComponent().getModel(); // ODataModel v2

          let LocalContentHeaderModel = this.getView().getModel("LocalContentHeaderModel");
          let PurchasedGoodsWorksServiceModel = this.getView().getModel("PurchasedGoodsWorksServiceModel");
          let ContractorEmployeesModel = this.getView().getModel("ContractorEmployeesModel");
          let KPOEmployeesWKOModel = this.getView().getModel("KPOEmployeesWKOModel");
          let ROKCitizenModel = this.getView().getModel("ROKCitizenModel");
          let LCCalculationModel = this.getView().getModel("LCCalculationModel");
          let InvoiceDetailsModel = this.getView().getModel("InvoiceDetailsModel");
          let AttachmentsModel = this.getView().getModel("AttachmentsModel");

          var sPath = "/LocalContentHeader_T('" + sObjectId + "')";
          oModel.read(sPath, {
            urlParameters: {
              $expand: [
                "purchasedGWS",
                "lcCalculation",
                "rokCitizen",
                "contractorEmployees",
                "kpoEmployeesWKO",
                "attachments",
                "invoiceDetails"
              ].join(","),
            },
            success: function (oData) {

              // Set Header
              LocalContentHeaderModel.setData(new LocalContentHeader(oData));

              let sStatus = oData.status_ID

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

              // Attachments
              let aAttachments = (oData.attachments && oData.attachments.results)
                ? oData.attachments.results.map(oItem => new Attachments(oItem))
                : [];
              AttachmentsModel.setData(aAttachments);

              let oAppModel = this.getView().getModel("appModel");

              const mFileToProperty = {
                "Purchase_GWS.pdf": "/purchaseGWSMode",
                "LC_Calculation.pdf": "/lcCalculationMode",
                "Contractor_Employees.pdf": "/contractorEmployeesMode",
                "ROK_CTZ_Employees.pdf": "/rokCtzEmployeesMode",
                "Employees_In_WKO.pdf": "/employeesInWkoMode"
              };

              Object.entries(mFileToProperty).forEach(([sFileName, sProperty]) => {
                let bExists = aAttachments.some(oItem => oItem.fileName === sFileName);
                if (bExists) {
                  oAppModel.setProperty(sProperty, "Display");
                }
                else {
                  oAppModel.setProperty(sProperty, "Edit");
                }
              });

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
              debugger

              let aInvoiceDetails = (oData.invoiceDetails && oData.invoiceDetails.results)
                ? oData.invoiceDetails.results.map(oItem => new InvoiceDetails(oItem))
                : [];
              InvoiceDetailsModel.setData(aInvoiceDetails);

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
          let oHeader = this.getView().getModel("LocalContentHeaderModel").getData();

          let aRecords = oModel.getData();
          if (!Array.isArray(aRecords)) {
            aRecords = [];
          }

          let oNewRecord;

          // If model is Purchase GWS → preload header fields
          if (sModelName === "PurchasedGoodsWorksServiceModel") {

            oNewRecord = new ConstructorFn();

            oNewRecord.contractNumber = oHeader.contractNumber;
            oNewRecord.contractAwardDate = oHeader.contractAwardDate;
            oNewRecord.contractExpiryDate = oHeader.contractExpireDate;
            oNewRecord.purchaseMethod = oHeader.purchaseType;
            oNewRecord.supplierName = oHeader.supplierName;
            oNewRecord.supplierBIN_IIN = oHeader.bin;
            oNewRecord.supplierAddress = oHeader.address;
            oNewRecord.totalContractValue = oHeader.totalContractValue;
            oNewRecord.stateRegActNumber = "381";

          }

          else {
            oNewRecord = new ConstructorFn();
          }

          aRecords.push(oNewRecord);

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
        onDeleteLCCalculation: function () {
          let oTable = this.byId("idlccalculationtable");
          let oSelectedIndices = oTable.getSelectedIndices();

          if (oSelectedIndices.length === 0) {
            MessageToast.show("Please select a row to delete.");
            return;
          }

          let oModel = this.getView().getModel("LCCalculationModel");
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
                      "/LCCalculation_T(ID=guid'" +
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
          const oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          const oTable = oView.byId("purchasedGoodsWorksServiceTable");
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oParentData = oParentModel.getData();
          const oChildModel = oView.getModel("PurchasedGoodsWorksServiceModel");
          const aChildRecords = oChildModel.getData() || [];
          const oBinding = oTable.getBinding("rows");
          if (!oBinding) return;

          const aContexts = oBinding.getContexts();
          const aRows = oTable.getRows();
          let bHasError = false;

          // Helper function to check if a value is empty
          const isEmpty = (val) =>
            val === null ||
            val === undefined ||
            val === "" ||
            val === 0.000 ||
            val === 0 ||
            val === 0.00;

          // Loop through each visible row
          aContexts.forEach((oContext, rowIndex) => {
            const oData = oContext.getObject();
            const oRow = aRows[rowIndex];
            if (!oRow) return;

            const aCells = oRow.getCells();

            // Reset all value states first
            aCells.forEach((cell) => {
              if (cell.setValueState) cell.setValueState("None");
            });

            // --- Mandatory fields ---
            const aMandatoryFields = [
              "contractNumber",           // Contract No
              "purchaseMethod",            // Purchase Method
              "contractSubject",           // Contract Subject
              "contractAwardDate",         // Contract Award Date
              "contractExpiryDate",        // Contract Expiry Date
              "countryOfResidency",        // Country of Residency
              "supplierName",              // Supplier Name
              "gwsDescription",            // GWS Description
            ];

            aMandatoryFields.forEach((sField) => {
              if (isEmpty(oData[sField])) {
                const oCell = aCells.find(
                  (c) =>
                    (c.getBindingInfo("value")?.parts?.[0]?.path === sField) ||
                    (c.getBindingInfo("selectedKey")?.parts?.[0]?.path === sField)
                );
                if (oCell && oCell.setValueState) {
                  oCell.setValueState("Error");
                  oCell.setValueStateText("This field is mandatory");
                  bHasError = true;
                }
              }
            });

            // --- Conditional fields when Contract Subject = '0' (Goods) ---
            if (oData.contractSubject === "0") {
              const oUnitMeasureCell = aCells.find(
                (c) => c.getBindingInfo("value")?.parts?.[0]?.path === "unitMeasureCode"
              );
              const oScopeCell = aCells.find(
                (c) => c.getBindingInfo("value")?.parts?.[0]?.path === "procurementScopeVolume"
              );

              if (isEmpty(oData.unitMeasureCode) && oUnitMeasureCell) {
                oUnitMeasureCell.setValueState("Error");
                oUnitMeasureCell.setValueStateText("Mandatory for Goods");
                bHasError = true;
              }

              if (isEmpty(oData.procurementScopeVolume) && oScopeCell) {
                oScopeCell.setValueState("Error");
                oScopeCell.setValueStateText("Mandatory for Goods");
                bHasError = true;
              }
            }
          });

          if (bHasError) {
            sap.m.MessageToast.show("Please correct highlighted fields before saving.");
            return;
          }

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

            function parseDateUTC(d) {
              return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
            }

            if (val instanceof Date) {
              if (isNaN(val.getTime())) throw new Error(`Invalid date in field: ${fieldName}`);
              return parseDateUTC(val).toISOString();
            }
            if (typeof val === "string") {
              const parsed = new Date(val);
              if (!isNaN(parsed.getTime())) return parseDateUTC(parsed).toISOString();
              throw new Error(`Invalid date string in field: ${fieldName}`);
            }
            if (typeof val === "number") {
              const d = new Date(val);
              if (!isNaN(d.getTime())) return parseDateUTC(d).toISOString();
              throw new Error(`Invalid numeric date in field: ${fieldName}`);
            }
            throw new Error(`Unsupported date type in field: ${fieldName}`);
          }


          function normalizeRecord(oChild) {
            const oNormalized = Object.assign({}, oChild);

            const decimalMap = {
              totalContractValue: 3,
              procurementScopeVolume: 3,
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
                  success: function (oCreated, oResponse) {
                    oChild.ID = oCreated.ID;
                  },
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
                  success: function () { },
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
          const oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          const oTable = oView.byId("idcontractortable");
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oParentData = oParentModel.getData();
          const oChildModel = oView.getModel("ContractorEmployeesModel");
          const aChildRecords = oChildModel.getData() || [];

          let bHasError = false;
          const aRows = oTable.getRows();

          aRows.forEach((oRow) => {
            const oContext = oRow.getBindingContext("ContractorEmployeesModel");
            if (!oContext) return;

            const oData = oContext.getObject();
            const aCells = oRow.getCells();

            const oContractorNameInput = aCells[0];
            const oTotalEmpInput = aCells[1];
            const oRokEmpInput = aCells[2];
            const oForeignEmpInput = aCells[3];

            let rowHasError = false;

            if (!oData.contractorName) {
              oContractorNameInput.setValueState("Error");
              oContractorNameInput.setValueStateText("Contractor Name is required");
              bHasError = true;
              rowHasError = true;
            } else {
              oContractorNameInput.setValueState("None");
            }

            if (oData.totalEmployees === "" || oData.totalEmployees === null || oData.totalEmployees === undefined) {
              oTotalEmpInput.setValueState("Error");
              oTotalEmpInput.setValueStateText("Total number of employees is required");
              bHasError = true;
              rowHasError = true;
            } else {
              oTotalEmpInput.setValueState("None");
            }

            if (oData.rokCitizenEmployees === "" || oData.rokCitizenEmployees === null || oData.rokCitizenEmployees === undefined) {
              oRokEmpInput.setValueState("Error");
              oRokEmpInput.setValueStateText("Number of RoK citizen employees is required");
              bHasError = true;
              rowHasError = true;
            } else {
              oRokEmpInput.setValueState("None");
            }

            if (oData.foreignEmployees === "" || oData.foreignEmployees === null || oData.foreignEmployees === undefined) {
              oForeignEmpInput.setValueState("Error");
              oForeignEmpInput.setValueStateText("Number of foreign employees is required");
              bHasError = true;
              rowHasError = true;
            } else {
              oForeignEmpInput.setValueState("None");
            }

            if (rowHasError) return;

            const iTotal = parseInt(oData.totalEmployees);
            const iRok = parseInt(oData.rokCitizenEmployees);
            const iForeign = parseInt(oData.foreignEmployees);

            if (isNaN(iTotal)) {
              oTotalEmpInput.setValueState("Error");
              oTotalEmpInput.setValueStateText("Enter numeric value");
              bHasError = true;
              return;
            } else {
              oTotalEmpInput.setValueState("None");
            }

            if (isNaN(iRok)) {
              oRokEmpInput.setValueState("Error");
              oRokEmpInput.setValueStateText("Enter numeric value");
              bHasError = true;
              return;
            } else {
              oRokEmpInput.setValueState("None");
            }

            if (isNaN(iForeign)) {
              oForeignEmpInput.setValueState("Error");
              oForeignEmpInput.setValueStateText("Enter numeric value");
              bHasError = true;
              return;
            } else {
              oForeignEmpInput.setValueState("None");
            }

            if (iRok + iForeign > iTotal) {
              oTotalEmpInput.setValueState("Error");
              oTotalEmpInput.setValueStateText("ROK + Foreign cannot exceed Total");

              oRokEmpInput.setValueState("Error");
              oForeignEmpInput.setValueState("Error");

              bHasError = true;
            } else {
              oTotalEmpInput.setValueState("None");
              oRokEmpInput.setValueState("None");
              oForeignEmpInput.setValueState("None");
            }
          });

          if (bHasError) {
            sap.m.MessageToast.show("Please fix validation errors in Contractor Employees table.");
            return;
          }

          if (!oParentData || !oParentData.ID) {
            MessageToast.show("Parent LocalContentHeader must be created first.");
            return;
          }

          oODataModel.setUseBatch(true);

          try {
            for (let index = 0; index < aChildRecords.length; index++) {
              let oChild = aChildRecords[index];
              oChild.parentKey_ID = oParentData.ID;

              let oPayload = Object.assign({}, oChild);

              if (!oChild.ID) {
                oODataModel.create("/ContractorEmployees_T", oPayload, {
                  groupId: "batchSave",
                  success: (oCreated) => {
                    oChild.ID = oCreated.ID;
                  },
                  error: (err) => {
                    throw new Error(err.message || "Error creating child");
                  }
                });
              } else {
                let sPath =
                  "/ContractorEmployees_T(ID=guid'" +
                  oChild.ID +
                  "',parentKey_ID='" +
                  oChild.parentKey_ID +
                  "')";

                oODataModel.update(sPath, oPayload, {
                  groupId: "batchSave",
                  success: () => { },
                  error: (err) => {
                    throw new Error(err.message || "Error updating child");
                  }
                });
              }
            }
          } catch (e) {
            MessageToast.show("Save failed: " + e.message);
            return;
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
            }
          });
        },

        onSaveRokctnemployee: function () {
          const oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          const oTable = oView.byId("idRokctznemployeetable");
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oParentData = oParentModel.getData();
          const oChildModel = oView.getModel("ROKCitizenModel");

          const aChildRecords = oChildModel.getData() || [];
          let bHasError = false;

          const aRows = oTable.getRows();

          aRows.forEach((oRow) => {
            const oContext = oRow.getBindingContext("ROKCitizenModel");
            if (!oContext) return;

            const oData = oContext.getObject();
            const aCells = oRow.getCells();

            // --- companyName ---
            const oCompanyNameInput = aCells[0]; // assuming companyName is 1st column
            if (!oData.companyName) {
              oCompanyNameInput.setValueState("Error");
              oCompanyNameInput.setValueStateText("Company Name is required");
              bHasError = true;
            } else {
              oCompanyNameInput.setValueState("None");
            }

            // --- totalPayrollPercent ---
            const oTotalPayrollInput = aCells[2]; // assuming totalPayrollPercent is 3rd column
            if (
              oData.totalPayrollPercent === undefined ||
              oData.totalPayrollPercent === null ||
              oData.totalPayrollPercent === ""
            ) {
              oTotalPayrollInput.setValueState("Error");
              oTotalPayrollInput.setValueStateText("Total payroll (%) is required");
              bHasError = true;
            } else {
              oTotalPayrollInput.setValueState("None");
            }

            // --- kazakhCitizenPayrollPercent ---
            const oKazakhPayrollInput = aCells[3]; // assuming kazakhCitizenPayrollPercent is 4th column
            if (
              oData.kazakhCitizenPayrollPercent === undefined ||
              oData.kazakhCitizenPayrollPercent === null ||
              oData.kazakhCitizenPayrollPercent === ""
            ) {
              oKazakhPayrollInput.setValueState("Error");
              oKazakhPayrollInput.setValueStateText(
                "Kazakh citizen payroll share (%) is required"
              );
              bHasError = true;
            } else {
              oKazakhPayrollInput.setValueState("None");
            }
          });

          if (bHasError) {
            sap.m.MessageToast.show("Please fill all mandatory fields in ROK Citizen Employees table.");
            return;
          }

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

          function toIsoDateString(val, fieldName) {
            if (!val && val !== 0) return null;

            function parseDateUTC(d) {
              return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
            }

            if (val instanceof Date) {
              if (isNaN(val.getTime())) throw new Error(`Invalid date in field: ${fieldName}`);
              return parseDateUTC(val).toISOString();
            }
            if (typeof val === "string") {
              const parsed = new Date(val);
              if (!isNaN(parsed.getTime())) return parseDateUTC(parsed).toISOString();
              throw new Error(`Invalid date string in field: ${fieldName}`);
            }
            if (typeof val === "number") {
              const d = new Date(val);
              if (!isNaN(d.getTime())) return parseDateUTC(d).toISOString();
              throw new Error(`Invalid numeric date in field: ${fieldName}`);
            }
            throw new Error(`Unsupported date type in field: ${fieldName}`);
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
                  success: function (oCreated, oResponse) {
                    oChild.ID = oCreated.ID;
                  },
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
                  success: function () { },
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
          const oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          const oTable = oView.byId("idEmployeeInWKOTtable");
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oParentData = oParentModel.getData();
          const oChildModel = oView.getModel("KPOEmployeesWKOModel");

          const aChildRecords = oChildModel.getData() || [];
          let bHasError = false;

          const aRows = oTable.getRows();

          aRows.forEach((oRow) => {
            const oContext = oRow.getBindingContext("KPOEmployeesWKOModel");
            if (!oContext) return;

            const oData = oContext.getObject();
            const aCells = oRow.getCells();

            const oContractorNameInput = aCells[0];
            if (!oData.contractorName) {
              oContractorNameInput.setValueState("Error");
              oContractorNameInput.setValueStateText("Contractor Name is required");
              bHasError = true;
            } else {
              oContractorNameInput.setValueState("None");
            }
            const oTotalEmpInput = aCells[1];
            if (
              oData.totalEmployees === undefined ||
              oData.totalEmployees === null ||
              oData.totalEmployees === ""
            ) {
              oTotalEmpInput.setValueState("Error");
              oTotalEmpInput.setValueStateText("Total Employees is required");
              bHasError = true;
            } else {
              oTotalEmpInput.setValueState("None");
            }

            // --- rokCitizenEmployeesWKO ---
            const oRokEmpInput = aCells[2];
            if (
              oData.rokCitizenEmployeesWKO === undefined ||
              oData.rokCitizenEmployeesWKO === null ||
              oData.rokCitizenEmployeesWKO === ""
            ) {
              oRokEmpInput.setValueState("Error");
              oRokEmpInput.setValueStateText("RoK Citizen Employees is required");
              bHasError = true;
            } else {
              oRokEmpInput.setValueState("None");
            }

            // --- foreignEmployeesWKO ---
            const oForeignEmpInput = aCells[3];
            if (
              oData.foreignEmployeesWKO === undefined ||
              oData.foreignEmployeesWKO === null ||
              oData.foreignEmployeesWKO === ""
            ) {
              oForeignEmpInput.setValueState("Error");
              oForeignEmpInput.setValueStateText("Foreign Employees is required");
              bHasError = true;
            } else {
              oForeignEmpInput.setValueState("None");
            }
          });

          if (bHasError) {
            sap.m.MessageToast.show("Please fill all mandatory fields in Employees in WKO table.");
            return;
          }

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
              comment: oChild.comment || "",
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
                  success: function (oCreated, oResponse) {
                    oChild.ID = oCreated.ID;
                  },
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
                  success: function () { },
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
        onSaveLCCalculation: function () {
          const oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel();
          let oParentModel = oView.getModel("LocalContentHeaderModel");
          let oParentData = oParentModel.getData();
          const oChildModel = oView.getModel("LCCalculationModel");
          const aChildRecords = oChildModel.getData() || [];
          const oTable = oView.byId("idlccalculationtable");
          let bHasError = false;

          // Get all rows currently rendered in the table
          const aRows = oTable.getRows();

          // Loop through each row and validate mandatory fields
          aRows.forEach((oRow, iIndex) => {
            const oContext = oRow.getBindingContext("LCCalculationModel");
            if (!oContext) return;

            const oData = oContext.getObject();

            // --- Validate contractName ---
            const oContractInput = oRow.getCells()[0];
            if (!oData.contractName) {
              oContractInput.setValueState("Error");
              oContractInput.setValueStateText("Contract Name is required");
              bHasError = true;
            } else {
              oContractInput.setValueState("None");
            }

            // --- Validate goodsWorksServiceName ---
            const oGWSInput = oRow.getCells()[1];
            if (!oData.goodsWorksServiceName) {
              oGWSInput.setValueState("Error");
              oGWSInput.setValueStateText("Goods/Works/Service Name is required");
              bHasError = true;
            } else {
              oGWSInput.setValueState("None");
            }

            // --- Validate localContentValue ---
            const oLCValueInput = oRow.getCells()[7];
            if (!oData.localContentValue && oData.localContentValue !== 0.000) {
              oLCValueInput.setValueState("Error");
              oLCValueInput.setValueStateText("Local Content Value is required");
              bHasError = true;
            } else {
              oLCValueInput.setValueState("None");
            }
          });

          if (bHasError) {
            sap.m.MessageToast.show("Please fill all mandatory fields in LC Calculation table.");
            return;
          }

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

            function parseDateUTC(d) {
              return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
            }

            if (val instanceof Date) {
              if (isNaN(val.getTime())) throw new Error(`Invalid date in field: ${fieldName}`);
              return parseDateUTC(val).toISOString();
            }
            if (typeof val === "string") {
              const parsed = new Date(val);
              if (!isNaN(parsed.getTime())) return parseDateUTC(parsed).toISOString();
              throw new Error(`Invalid date string in field: ${fieldName}`);
            }
            if (typeof val === "number") {
              const d = new Date(val);
              if (!isNaN(d.getTime())) return parseDateUTC(d).toISOString();
              throw new Error(`Invalid numeric date in field: ${fieldName}`);
            }
            throw new Error(`Unsupported date type in field: ${fieldName}`);
          }

          function normalizeRecord(oChild) {
            const oNormalized = Object.assign({}, oChild);

            // decimal fields mapping
            const decimalMap = {
              purchaseVolumePhysical: 3,
              actualPurchaseValue: 3,
              mi: 3,
              rj: 3,
              localContentValue: 3,
              localContentServicePerc: 2
            };

            Object.keys(decimalMap).forEach(function (field) {
              oNormalized[field] = toDecimalString(oChild[field], decimalMap[field], field);
            });

            // date fields
            oNormalized.stKzCertificateDate = toIsoDateString(oChild.stKzCertificateDate, "stKzCertificateDate");

            oNormalized.parentKey_ID = oChild.parentKey_ID || oParentData.ID;
            return oNormalized;
          }

          try {
            for (let index = 0; index < aChildRecords.length; index++) {
              let oChild = aChildRecords[index];
              oChild.parentKey_ID = oParentData.ID;

              let oPayload = normalizeRecord(oChild);

              if (!oChild.ID) {
                oODataModel.create("/LCCalculation_T", oPayload, {
                  groupId: "batchSave",
                  success: function (oCreated, oResponse) {
                    oChild.ID = oCreated.ID;
                  },
                  error: function (err) { throw new Error(err.message || "Error creating child"); }
                });
              } else {
                let sPath =
                  "/LCCalculation_T(ID=guid'" +
                  oChild.ID +
                  "',parentKey_ID='" +
                  oChild.parentKey_ID +
                  "')";
                oODataModel.update(sPath, oPayload, {
                  groupId: "batchSave",
                  success: function () { },
                  error: function (err) { throw new Error(err.message || "Error updating child"); }
                });
              }
            }
          } catch (e) {
            MessageToast.show("Save failed: " + e.message);
            console.error(e);
            return;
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


        onPreviewContractorEmployees: function () {
          this.getView().setBusy(true);
          this.getView().getModel("appModel").setProperty("/SignButtonMode", "Visible")
          let oHeaderModelData = this.getView().getModel("LocalContentHeaderModel").getData();
          let localContentId = oHeaderModelData.ID;

          let oModel = this.getOwnerComponent().getModel();


          oModel.callFunction("/contractEmployeesAdobeForm", {
            method: "POST",
            urlParameters: {
              localContentID: localContentId
            },
            success: function (oData) {
              this.getView().setBusy(false);
              const sBase64 = oData.contractEmployeesAdobeForm;
              this.fileContent = sBase64;
              const sContent = `<iframe style="width:100%;height:100%;border:none;" 
                                    src="data:application/pdf;base64,${sBase64}">
                              </iframe>`;

              this.getView().getModel("appModel").setProperty("/iFrame", sContent);
              this.getView().getModel("appModel").setProperty("/fileName", "Contractor_Employees.pdf");

              this._showPreviewDialog(sBase64);

            }.bind(this),
            error: function (oError) {
              this.getView().setBusy(false);
              console.error("Action call failed:", oError);
            }.bind(this)
          });
        },
        onPreviewRokctznEmployee: function () {
          this.getView().setBusy(true);
          this.getView().getModel("appModel").setProperty("/SignButtonMode", "Visible")
          let oHeaderModelData = this.getView().getModel("LocalContentHeaderModel").getData();
          let localContentId = oHeaderModelData.ID;

          let oModel = this.getOwnerComponent().getModel();


          oModel.callFunction("/rokCitizenAdobeForm", {
            method: "POST",
            urlParameters: {
              localContentID: localContentId
            },
            success: function (oData) {
              this.getView().setBusy(false);
              const sBase64 = oData.rokCitizenAdobeForm;
              this.fileContent = sBase64;
              const sContent = `<iframe style="width:100%;height:100%;border:none;" 
                                    src="data:application/pdf;base64,${sBase64}">
                              </iframe>`;

              this.getView().getModel("appModel").setProperty("/iFrame", sContent);
              this.getView().getModel("appModel").setProperty("/fileName", "ROK_CTZ_Employees.pdf");

              this._showPreviewDialog(sBase64);

            }.bind(this),
            error: function (oError) {
              this.getView().setBusy(false);
              console.error("Action call failed:", oError);
            }.bind(this)
          });
        },
        onPreviewEmployeeInWKOT: function () {
          this.getView().setBusy(true);
          this.getView().getModel("appModel").setProperty("/SignButtonMode", "Visible")
          let oHeaderModelData = this.getView().getModel("LocalContentHeaderModel").getData();
          let localContentId = oHeaderModelData.ID;

          let oModel = this.getOwnerComponent().getModel();


          oModel.callFunction("/employeesInvolvedInWKOAdobeForm", {
            method: "POST",
            urlParameters: {
              localContentID: localContentId
            },
            success: function (oData) {
              this.getView().setBusy(false);
              const sBase64 = oData.employeesInvolvedInWKOAdobeForm;
              this.fileContent = sBase64;
              const sContent = `<iframe style="width:100%;height:100%;border:none;" 
                                    src="data:application/pdf;base64,${sBase64}">
                              </iframe>`;

              this.getView().getModel("appModel").setProperty("/iFrame", sContent);
              this.getView().getModel("appModel").setProperty("/fileName", "Employees_In_WKO.pdf");

              this._showPreviewDialog(sBase64);

            }.bind(this),
            error: function (oError) {
              this.getView().setBusy(false);
              console.error("Action call failed:", oError);
            }.bind(this)
          });
        },
        onPreviewPurchasedGWS: function () {
          this.getView().setBusy(true);
          this.getView().getModel("appModel").setProperty("/SignButtonMode", "Visible")
          let oHeaderModelData = this.getView().getModel("LocalContentHeaderModel").getData();
          let localContentId = oHeaderModelData.ID;

          let oModel = this.getOwnerComponent().getModel();


          oModel.callFunction("/purchaseGWSAdobeForm", {
            method: "POST",
            urlParameters: {
              localContentID: localContentId
            },
            success: function (oData) {
              this.getView().setBusy(false);
              const sBase64 = oData.purchaseGWSAdobeForm;
              this.fileContent = sBase64;
              const sContent = `<iframe style="width:100%;height:100%;border:none;" 
                                    src="data:application/pdf;base64,${sBase64}">
                              </iframe>`;

              this.getView().getModel("appModel").setProperty("/iFrame", sContent);
              this.getView().getModel("appModel").setProperty("/fileName", "Purchase_GWS.pdf");

              this._showPreviewDialog(sBase64);

            }.bind(this),
            error: function (oError) {
              this.getView().setBusy(false);
              console.error("Action call failed:", oError);
            }.bind(this)
          });
        },
        onPreviewLCCalculation: function () {
          this.getView().setBusy(true);
          this.getView().getModel("appModel").setProperty("/SignButtonMode", "Visible")
          let oHeaderModelData = this.getView().getModel("LocalContentHeaderModel").getData();
          let localContentId = oHeaderModelData.ID;

          let oModel = this.getOwnerComponent().getModel();


          oModel.callFunction("/lcCalculationAdobeForm", {
            method: "POST",
            urlParameters: {
              localContentID: localContentId
            },
            success: function (oData) {
              this.getView().setBusy(false);
              const sBase64 = oData.lcCalculationAdobeForm;
              this.fileContent = sBase64;
              const sContent = `<iframe style="width:100%;height:100%;border:none;" 
                                    src="data:application/pdf;base64,${sBase64}">
                              </iframe>`;

              this.getView().getModel("appModel").setProperty("/iFrame", sContent);
              this.getView().getModel("appModel").setProperty("/fileName", "LC_Calculation.pdf");

              this._showPreviewDialog(sBase64);

            }.bind(this),
            error: function (oError) {
              this.getView().setBusy(false);
              console.error("Action call failed:", oError);
            }.bind(this)
          });
        },

        _showPreviewDialog: function (sBase64) {
          let oView = this.getView();

          // Set the iframe HTML with 90% viewport height
          const sContent = `<iframe 
                        style="width:100%;height:90vh;border:none;" 
                        src="data:application/pdf;base64,${sBase64}">
                      </iframe>`;

          oView.getModel("appModel").setProperty("/iFrame", sContent);

          if (!this._oPDFDialog) {
            Fragment.load({
              id: oView.getId(),
              name: "com.kpo.supplierreport.fragments.PDFDialog",
              controller: this
            }).then(function (oDialog) {
              this._oPDFDialog = oDialog;
              this._pdfBase64 = sBase64;
              oView.addDependent(oDialog);
              oDialog.open();
            }.bind(this));
          } else {
            this._pdfBase64 = sBase64;
            this._oPDFDialog.open();
          }
        },

        closePreviewPDFDialog: function () {
          this._oPDFDialog.close();
        },

        onDownloadPDF: function () {
          if (this._pdfBase64) {
            const link = document.createElement("a");
            link.href = "data:application/pdf;base64," + this._pdfBase64;
            link.download = this.getView().getModel("appModel").getProperty("/fileName");
            link.click();
          }
        },
        onSignPDF: function () {
          let that = this;
          this.connect().then(async function () {
            let fileContent = that.fileContent;
            that.requestNCASign(that, fileContent);
          }).catch(function (err) {

          });
        },

        connect: function () {
          let SOCKET_URL = "wss://127.0.0.1:13579/";
          let callback = null;

          return new Promise(function (resolve, reject) {
            let webSocket = new WebSocket(SOCKET_URL);

            webSocket.attachOpen(function (oEvent) {
              resolve(webSocket);
            });

            webSocket.attachError(function (err) {
              MessageBox.error("Please Install or run NCA layer on your system")
              reject(err);
            });

            webSocket.attachClose(function (event) {
              if (event.wasClean) {
              } else {
              }
            });
          });
        },
        /**
         * Request NCA Sign
         * @param {*} controller 
         * @param {*} fileContent 
         * @returns 
         */
        requestNCASign: async function (controller, fileContent) {
          let signatureType;

          let dataToSign = fileContent;

          let decode = true;

          let encapsulate;

          let digested;

          let extKeyUsageOidString = "1.3.6.1.5.5.7.3.2";
          let extKeyUsageOids;

          let caCertsString;
          let caCerts;

          let iin;
          let bin;
          let serialNumber;

          let signInfo = {
            module: "kz.gov.pki.knca.basics",
            method: "sign",
            args: {
              allowedStorages: ["PKCS12", "AKKaztokenStore", "AKKZIDCardStore"], //selectedStorages,
              format: "cms",
              data: dataToSign,
              signingParams: { decode },
              signerParams: {
                extKeyUsageOids: [extKeyUsageOidString], //extKeyUsageOids,
                /*"iin": iin,
                              "bin": bin,
                              "serialNumber": serialNumber,*/
                chain: [], //caCerts
              },
              locale: "en",
            },
          };

          return controller
            .connect()
            .then((webSocket) => {
              webSocket.send(JSON.stringify(signInfo));

              return new Promise((resolve, reject) => {
                webSocket.attachMessage(function (oEvent) {
                  let response = JSON.parse(oEvent.mParameters.data);
                  if (response != null) {
                    let responseStatus = response["status"];
                    if (responseStatus === true) {
                      let responseBody = response["body"];
                      if (responseBody != null) {
                        if (responseBody.hasOwnProperty("result")) {
                          let result = responseBody.result;
                          controller.cmsString = result;
                          // MessageBox.success(controller.getResourceBundle().getText("msgSignedLocally"));
                          controller.SubmitSignedFile();
                          $("#signature").val(result);
                          // controller.getSignData();
                        }
                      }
                    } else if (responseStatus === false) {
                      let responseCode = response["code"];
                      alert(responseCode);
                    }
                  }
                  resolve(response);
                });
              });
            })
            .catch(function (err) {
            });
        },
        SubmitSignedFile: async function () {
          this._oPDFDialog.close();
          this.getView().setBusy(true);
          try {
            let sBase64 = this._getBase64FromCMS(this.cmsString);
            let sFileName = this.getView().getModel("appModel").getProperty("/fileName");

            let signedBase64 = await this._getEmbeddedPDF(sBase64, sFileName);

            await this._createDocument(signedBase64);
            await this._createAttachments();

          } catch (oError) {
            MessageBox.error("Error while submitting signed file");
            console.error(oError);

          } finally {
            this.getView().setBusy(false);
          }
        },

        _getBase64FromCMS: function (cmsString) {
          let cmsData = cmsString;
          cmsData = cmsData[0].replace(
            /-----BEGIN CMS-----|-----END CMS-----|\s/g,
            ""
          );

          const binaryString = atob(cmsData);
          const bytes = new Uint8Array(binaryString.length);

          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          // Convert Uint8Array to base64
          const base64String = this.arrayBufferToBase64(bytes);
          return base64String;
        },

        arrayBufferToBase64: function (buffer) {
          let binary = "";
          const bytes = new Uint8Array(buffer);
          const len = bytes.byteLength;
          for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          return window.btoa(binary);
        },

        _getEmbeddedPDF: function (sBase64, sFileExtension) {
          let that = this;
          let oModel = that.getOwnerComponent().getModel("EsignModel");

          return new Promise(function (resolve, reject) {
            oModel.callFunction("/getEmbeddedPDFWithSignee", {
              refreshAfterChange: true,
              method: "POST",
              urlParameters: {
                cmsString: sBase64,
                FileName: sFileExtension
              },
              success: function (oData) {
                resolve(oData.getEmbeddedPDFWithSignee);
              },
              error: function (oError) {
                reject(oError);
              }
            });
          });
        },

        _createDocument: function (sContent) {
          let localContentHeaderModel = this.getView().getModel("LocalContentHeaderModel");
          let localContentId = localContentHeaderModel.getProperty("/ID");
          let fileName = this.getView().getModel("appModel").getProperty("/fileName");
          let oDataModel = this.getOwnerComponent().getModel();

          let oData = {
            folderName: localContentId,
            operation: "W",
            fileName: fileName,
            content: sContent
          };

          return new Promise(function (resolve, reject) {
            oDataModel.create("/OpenTextDocumentSet", oData, {
              success: function (oData) {
                resolve(oData);
              },
              error: function (oError) {
                reject(oError);
              }
            });
          });
        },

        _createAttachments: function () {
          let oModel = this.getOwnerComponent().getModel();
          let oAppModel = this.getView().getModel("appModel");
          let localContentHeaderModel = this.getView().getModel("LocalContentHeaderModel");
          let localContentId = localContentHeaderModel.getProperty("/ID");
          let fileName = this.getView().getModel("appModel").getProperty("/fileName");

          let oPayload = {
            Parentkey_ID: localContentId,
            fileName: fileName,
            fileType: "PDF"
          };

          return new Promise(function (resolve, reject) {
            oModel.create("/LocalContentAttachment_T", oPayload, {
              success: function () {
                const mFileToProperty = {
                  "Purchase_GWS.pdf": "/purchaseGWSMode",
                  "LC_Calculation.pdf": "/lcCalculationMode",
                  "Contractor_Employees.pdf": "/contractorEmployeesMode",
                  "ROK_CTZ_Employees.pdf": "/rokCtzEmployeesMode",
                  "Employees_In_WKO.pdf": "/employeesInWkoMode"
                };

                if (mFileToProperty[fileName]) {
                  oAppModel.setProperty(mFileToProperty[fileName], "Display");
                }
                MessageBox.success("File Signed Successfully");
                resolve();
              }.bind(this),
              error: function (err) {
                MessageBox.error("Error while saving attachments to db", err);
                reject(err);
              }
            });
          });
        },

        onPreviewSignedFile: async function (oEvent) {
          let oView = this.getView();
          oView.setBusy(true);
          this.getView().getModel("appModel").setProperty("/SignButtonMode", "Invisible")
          try {
            let sButtonId = oEvent.getSource().getId().split("--").pop();

            const mButtonToFile = {
              "PreviewPurchaseGWS": "Purchase_GWS.pdf",
              "PreviewLCCalculation": "LC_Calculation.pdf",
              "PreviewContractorEmployees": "Contractor_Employees.pdf",
              "PreviewRoKCtzEmployees": "ROK_CTZ_Employees.pdf",
              "PreviewEmployeesInWko": "Employees_In_WKO.pdf"
            };

            let sFileName = mButtonToFile[sButtonId];

            let oReadData = await this._readDocument(sFileName);
            let signedBase64 = oReadData.content;

            const sContent = `<iframe style="width:100%;height:100%;border:none;" 
                              src="data:application/pdf;base64,${signedBase64}">
                          </iframe>`;

            oView.getModel("appModel").setProperty("/iFrame", sContent);
            oView.getModel("appModel").setProperty("/fileName", oReadData.fileName);

            this._showPreviewDialog(signedBase64);
          } catch (oError) {
            MessageBox.error("Error while loading preview");
            console.error(oError);
          } finally {
            oView.setBusy(false);
          }
        },

        _readDocument: function (sFileName) {
          let localContentHeaderModel = this.getView().getModel("LocalContentHeaderModel");
          let localContentId = localContentHeaderModel.getProperty("/ID");
          let oDataModel = this.getOwnerComponent().getModel();

          let oData = {
            folderName: localContentId,
            operation: "R",
            fileName: sFileName,
            content: ""
          };

          return new Promise(function (resolve, reject) {
            oDataModel.create("/OpenTextDocumentSet", oData, {
              success: function (oData) {
                resolve(oData);
              },
              error: function (oError) {
                reject(oError);
              }
            });
          });
        },

        onCancel: function () {
          this.getOwnerComponent().getRouter().navTo("RouteHomePage")
        },

        onSubmitForApproval: async function () {
          this.getView().setBusy(true);
          let oHeaderModelData = this.getView().getModel("LocalContentHeaderModel").getData();
          delete oHeaderModelData.status;
          oHeaderModelData.status_ID = "2";
          let localContentId = oHeaderModelData.ID;
          let oModel = this.getOwnerComponent().getModel();
          let sPath = `/LocalContentHeader_T(ID='${localContentId}')`;

          try {
            await new Promise((resolve, reject) => {
              oModel.callFunction("/TriggerWorkflow", {
                method: "POST",
                urlParameters: {
                  localContentID: localContentId
                },
                success: resolve,
                error: reject
              });
            });

            await new Promise((resolve, reject) => {
              oModel.update(sPath, oHeaderModelData, {
                success: resolve,
                error: reject
              });
            });


            this.getView().setBusy(false);
            MessageBox.success("Report sent for approval");
          } catch (oError) {
            this.getView().setBusy(false);
            MessageBox.error(oError.message || oError);
          }
        },
        onManualSignPurchasedGWS: function () {
          this.getView().getModel("appModel").setProperty("/fileName", "Purchase_GWS.pdf");
          this._openManualSignDialog()
        },
        onManualSignLCCalculation: function () {
          this.getView().getModel("appModel").setProperty("/fileName", "LC_Calculation.pdf");
          this._openManualSignDialog()
        },
        onManualSignContractorEmployees: function () {
          this.getView().getModel("appModel").setProperty("/fileName", "Contractor_Employees.pdf");
          this._openManualSignDialog()
        },
        onManualSignRokCtzEmployees: function () {
          this.getView().getModel("appModel").setProperty("/fileName", "ROK_CTZ_Employees.pdf");
          this._openManualSignDialog()
        },
        onManualSignEmployeesInWko: function () {
          this.getView().getModel("appModel").setProperty("/fileName", "Employees_In_WKO.pdf");
          this._openManualSignDialog()
        },
        _openManualSignDialog: function () {
          if (!this.oManualSignDialog) {
            Fragment.load({
              id: this.getView().getId(),
              name: "com.kpo.supplierreport.fragments.ManualSignDialog",
              controller: this
            }).then((oDialog) => {
              this.oManualSignDialog = oDialog;
              this.getView().addDependent(this.oManualSignDialog);
              this._resetManualSignDialog();
              oDialog.open();
            });
          } else {
            this._resetManualSignDialog();
            this.oManualSignDialog.open();
          }
        },
        _resetManualSignDialog: function () {
          this._oManualSelectedFile = null;

          const oFileUploader = Fragment.byId(this.getView().getId(), "fileUploader");
          if (oFileUploader) {
            oFileUploader.clear();
            oFileUploader.setValue("");
          }
        },

        onManualFileChange: function (oEvent) {
          const oFile = oEvent.getParameter("files")[0];
          if (oFile) {
            this._oManualSelectedFile = oFile;
            sap.m.MessageToast.show("File selected: " + oFile.name);
          }
        },

        onSubmitManualSignDialog: async function () {
          if (!this._oManualSelectedFile) {
            MessageToast.show("Please upload a file before submitting.");
            return;
          }

          this.oManualSignDialog.setBusy(true);

          try {
            const signedBase64 = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = (e) => resolve(e.target.result.split(",")[1]);
              reader.onerror = (err) => reject(err);
              reader.readAsDataURL(this._oManualSelectedFile);
            });

            await this._createDocument(signedBase64);
            await this._createAttachments();

            MessageToast.show("File submitted successfully!");
            this.oManualSignDialog.close();

          } catch (oError) {
            MessageBox.error("Error while submitting signed file");
            console.error(oError);

          } finally {
            this.oManualSignDialog.setBusy(false); // stop busy indicator
          }
        },

        onCancelManualSignDialog: function () {
          this.oManualSignDialog.close();
        },
        onUploadCompleted: function (oEvent) {
          let oFiles = oEvent.getParameter("files");
          let oFileUploader = this.getView().byId("fileUploaderId");

          if (!oFiles || oFiles.length === 0) {
            return;
          }

          let oFile = oFiles[0];

          let oModel = this.getView().getModel("appModel");
          let lcrAttachmentsModel = this.getView().getModel("AttachmentsModel")
          let oReader = new FileReader();

          oReader.onload = function (e) {
            let sBase64 = e.target.result.split(",")[1];

            let oPayload = {
              fileName: oFile.name,
              fileType: oFile.type,
              content: sBase64
            };

            let aAttachments = oModel.getProperty("/Attachments") || [];
            aAttachments.push(oPayload);
            oModel.setProperty("/Attachments", aAttachments);

            let oPayloadWithoutContent = {
              fileName: oFile.name,
              fileType: oFile.type
            };

            let aLCRAttachments = lcrAttachmentsModel.getData() || [];
            aLCRAttachments.push(oPayloadWithoutContent);
            lcrAttachmentsModel.setData(aLCRAttachments);

            oModel.updateBindings(true);
            if (oFileUploader) {
              oFileUploader.setValue("");
            }
          };

          oReader.readAsDataURL(oFile);
        },
        onSaveAttachments: async function () {
          let oView = this.getView();
          let oAppModel = oView.getModel("appModel");
          let aAttachments = oAppModel.getProperty("/Attachments");

          if (!aAttachments || aAttachments.length === 0) {
            MessageBox.error("Please upload new files to save");
            return;
          }

          oView.setBusy(true);

          try {
            await this._createDocumentsForUploadedFiles();
            await this._createAttachmentsForUploadedFiles();
            MessageToast.show("Attachments saved successfully");
            oAppModel.setProperty("/Attachments", [])
          }
          catch (error) {
            MessageBox.error("Failed to save attachments to OpenText");
            console.error("OpenText Error:", error);
          }
          finally {
            oView.setBusy(false);
          }
        },

        _createDocumentsForUploadedFiles: function () {
          let oView = this.getView();
          let localContentHeaderModel = oView.getModel("LocalContentHeaderModel");
          let localContentId = localContentHeaderModel.getProperty("/ID");

          let oDataModel = this.getOwnerComponent().getModel();
          let aAttachmentsData = oView.getModel("appModel").getProperty("/Attachments");

          let aPromises = aAttachmentsData.map(item => {
            let fileName = item.fileName;
            let content = item.content;

            let oData = {
              folderName: localContentId,
              operation: "W",
              fileName: fileName,
              content: content
            };

            return new Promise(function (resolve, reject) {
              oDataModel.create("/OpenTextDocumentSet", oData, {
                success: resolve,
                error: reject
              });
            });
          });

          return Promise.all(aPromises);
        },

        _createAttachmentsForUploadedFiles: function () {
          const oModel = this.getOwnerComponent().getModel();
          const localContentHeaderModel = this.getView().getModel("LocalContentHeaderModel");
          const localContentId = localContentHeaderModel.getProperty("/ID");

          const aAttachments = this.getView().getModel("appModel").getProperty("/Attachments");

          const aPromises = aAttachments.map((oItem) => {
            const oPayload = {
              Parentkey_ID: localContentId,
              fileName: oItem.fileName,
              fileType: oItem.fileType
            };

            return new Promise((resolve, reject) => {
              oModel.create("/LocalContentAttachment_T", oPayload, {
                success: resolve,
                error: reject
              });
            });
          });

          return Promise.all(aPromises);
        },
        onDownloadAttachment: async function (oEvent) {
          const oView = this.getView();
          oView.setBusy(true);

          try {
            const oContext = oEvent.getSource().getBindingContext("AttachmentsModel");
            const sFileName = oContext.getProperty("fileName");
            const sFileType = oContext.getProperty("fileType");

            const oReadData = await this._readDocument(sFileName);
            const sBase64 = oReadData.content;

            this._downloadBase64File(sBase64, sFileName, sFileType);
          } catch (oError) {
            MessageBox.error("Failed to download file");
          } finally {
            oView.setBusy(false);
          }
        },

        _downloadBase64File: function (sBase64, sFileName, sFileType) {
          const byteCharacters = atob(sBase64);
          const byteNumbers = new Array(byteCharacters.length);

          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }

          const byteArray = new Uint8Array(byteNumbers);

          let mimeType = "application/octet-stream";
          if (sFileType === "PDF") mimeType = "application/pdf";
          if (sFileType === "pdf") mimeType = "application/pdf";
          if (sFileType === "png") mimeType = "image/png";
          if (sFileType === "jpg" || sFileType === "jpeg") mimeType = "image/jpeg";
          if (sFileType === "txt") mimeType = "text/plain";
          if (sFileType === "docx") mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

          const blob = new Blob([byteArray], { type: mimeType });
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = sFileName;
          link.click();
          URL.revokeObjectURL(link.href);
        },
        onDeleteSelectedFiles: function (oEvent) {
          const oContext = oEvent.getSource().getBindingContext("AttachmentsModel");
          const oData = oContext.getObject();
          const sFileName = oData.fileName;

          MessageBox.confirm(
            `Delete file '${sFileName}'?`,
            {
              actions: [MessageBox.Action.DELETE, MessageBox.Action.CANCEL],
              onClose: (sAction) => {
                if (sAction === MessageBox.Action.DELETE) {
                  this._deleteAttachmentDecision(oData, oContext);
                }
              }
            }
          );
        },

        _deleteAttachmentDecision: async function (oData, oContext) {
          const oView = this.getView();
          oView.setBusy(true);

          try {
            // If there's a DB ID -> do the full server delete (OpenText + DB) then remove locally
            if (oData.ID) {
              await this._deleteFromOpenText(oData.fileName);
              await this._deleteFromDbAttachment(oData.ID);
              this._removeFromJsonModels(oData, oContext);
              MessageToast.show("File deleted successfully");
              return;
            }

            // Otherwise it's only client-side — just remove it locally
            this._removeFromJsonModels(oData, oContext);
            MessageToast.show("File deleted successfully");
          }
          catch (err) {
            console.error("Delete error:", err);
            MessageBox.error("Failed to delete attachment. See console for details.");
          }
          finally {
            oView.setBusy(false);
          }
        },

        /* --- helper: delete from OpenText by fileName + parent folder (use parent ID) --- */
        _deleteFromOpenText: function (fileName) {
          const parentId = this.getView().getModel("LocalContentHeaderModel").getProperty("/ID");
          const oDataModel = this.getOwnerComponent().getModel();

          let oData = {
            folderName: parentId,
            operation: "D",
            fileName: fileName,
            content: ""
          };

          return new Promise(function (resolve, reject) {
            oDataModel.create("/OpenTextDocumentSet", oData, {
              success: function (oData) {
                resolve(oData);
              },
              error: function (oError) {
                reject(oError);
              }
            });
          });
        },

        /* --- helper: delete DB attachment by ID (key) --- */
        _deleteFromDbAttachment: function (sDbId) {
          const parentId = this.getView().getModel("LocalContentHeaderModel").getProperty("/ID");
          const oDataModel = this.getOwnerComponent().getModel();

          // Adjust key formatting to match your service metadata (single-key or composite)
          const sPath = `/LocalContentAttachment_T(ID='${sDbId}',Parentkey_ID='${parentId}')`;

          return new Promise((resolve, reject) => {
            oDataModel.remove(sPath, {
              success: resolve,
              error: reject
            });
          });
        },

        /* --- helper: remove from frontend models (AttachmentsModel and appModel /Attachments) --- */
        _removeFromJsonModels: function (oData, oContext) {
          const oAttachmentsModel = this.getView().getModel("AttachmentsModel");
          const oAppModel = this.getView().getModel("appModel");

          // Remove from AttachmentsModel (list bound to table)
          const aAttachmentsView = oAttachmentsModel.getData() || [];
          const iIndexView = aAttachmentsView.indexOf(oContext.getObject());
          if (iIndexView > -1) {
            aAttachmentsView.splice(iIndexView, 1);
            oAttachmentsModel.setData(aAttachmentsView);
          } else {
            // fallback: try to find by filename
            const iFallback = aAttachmentsView.findIndex(x => x.fileName === oData.fileName && x.fileType === oData.fileType);
            if (iFallback > -1) {
              aAttachmentsView.splice(iFallback, 1);
              oAttachmentsModel.setData(aAttachmentsView);
            }
          }

          // Remove from appModel /Attachments (where you store content/base64)
          const aAttachmentsApp = oAppModel.getProperty("/Attachments") || [];
          const iIndexApp = aAttachmentsApp.findIndex(x => x.fileName === oData.fileName && x.fileType === oData.fileType);
          if (iIndexApp > -1) {
            aAttachmentsApp.splice(iIndexApp, 1);
            oAppModel.setProperty("/Attachments", aAttachmentsApp);
          }
        },

        onUomValueHelp: function (oEvent) {
          this._oUomInput = oEvent.getSource();

          if (!this._oUomDialog) {

            Fragment.load({
              id: this.getView().getId(),
              name: "com.kpo.supplierreport.fragments.UOMF4",
              controller: this
            }).then(function (oDialog) {

              this._oUomDialog = oDialog;
              this.getView().addDependent(this._oUomDialog);

              this.byId("UOM").bindItems({
                path: "/UOM_T",
                template: new sap.m.StandardListItem({
                  title: "{Desc}",
                  description: "{Code}"
                })
              });

              this._oUomDialog.open();

            }.bind(this));

          } else {
            this._oUomDialog.open();
          }
        },

        onSelectUOM: function (oEvent) {
          const oItem = oEvent.getParameter("listItem");
          const oCtx = oItem.getBindingContext();

          this._oUomInput.setValue(oCtx.getProperty("Desc"));

          this._closeUomDialog();
        },

        onSearchUOM: function (oEvent) {
          const sValue = oEvent.getSource().getValue().replace(/\*/g, "");

          const oFilter = new Filter({
            filters: [
              new Filter("Code", FilterOperator.Contains, sValue),
              new Filter("Desc", FilterOperator.Contains, sValue)
            ],
            and: false
          });

          const oBinding = this.byId("UOM").getBinding("items");

          if (oBinding) {
            oBinding.filter(oFilter);
          }
        },

        onCloseUOM: function () {
          this._closeUomDialog();
        },

        _closeUomDialog: function () {
          if (this._oUomDialog) {
            this._oUomDialog.close();
            this._oUomDialog.destroy();
            this._oUomDialog = null;
          }
        },
        onLegalEntityValueHelp: function (oEvent) {
          this._oLegalEntityInput = oEvent.getSource();
          console.log("Legal Entity F4 clicked");

          if (!this._oLegalEntityDialog) {
            Fragment.load({
              id: this.getView().getId(),
              name: "com.kpo.supplierreport.fragments.LegalEntityF4",
              controller: this
            }).then(function (oDialog) {
              this._oLegalEntityDialog = oDialog;
              this.getView().addDependent(oDialog);

              this.byId("LegalEntity").bindItems({
                path: "/LegalEntity_T",
                template: new sap.m.StandardListItem({
                  title: "{Desc}",
                  description: "{Code}"
                })
              });

              oDialog.open();
            }.bind(this));
          } else {
            this._oLegalEntityDialog.open();
          }
        },

        onSelectLegalEntity: function (oEvent) {
          const oItem = oEvent.getParameter("listItem");
          const oCtx = oItem.getBindingContext();
          this._oLegalEntityInput.setValue(oCtx.getProperty("Desc"));
          this._closeLegalEntityDialog();
        },

        onSearchLegalEntity: function (oEvent) {
          const sValue = oEvent.getSource().getValue().replace(/\*/g, "");

          const oFilter = new sap.ui.model.Filter({
            filters: [
              new sap.ui.model.Filter("Code", sap.ui.model.FilterOperator.Contains, sValue),
              new sap.ui.model.Filter("Desc", sap.ui.model.FilterOperator.Contains, sValue)
            ],
            and: false
          });

          const oBinding = this.byId("LegalEntity").getBinding("items");
          if (oBinding) {
            oBinding.filter(oFilter);
          }
        },

        onCloseLegalEntity: function () {
          this._closeLegalEntityDialog();
        },

        _closeLegalEntityDialog: function () {
          if (this._oLegalEntityDialog) {
            this._oLegalEntityDialog.close();
            this._oLegalEntityDialog.destroy();
            this._oLegalEntityDialog = null;
          }
        },

        onGWSValueHelp: function (oEvent) {
          this.sInput = oEvent.getSource();
          this.oRowContext = this.sInput.getBindingContext("PurchasedGoodsWorksServiceModel");

          if (!this.oGWSDialog) {
            Fragment.load({
              id: this.getView().getId(),
              name: "com.kpo.supplierreport.fragments.GWSF4",
              controller: this
            }).then((oDialog) => {
              this.oGWSDialog = oDialog;
              this.getView().addDependent(this.oGWSDialog);

              this.byId("GWS").bindItems({
                path: "/GwsCode_T",
                template: new StandardListItem({
                  title: "{GwsCode}",
                  description: "{GwsDescription}"
                })
              });

              this.oGWSDialog.open();
            });
          } else {
            this.oGWSDialog.open();
          }
        },


        closeGWS: function () {
          if (this.oGWSDialog) {
            this.oGWSDialog.close();
            this.oGWSDialog.destroy();
            this.oGWSDialog = null;
          }
        },

        onSelectGWS: function (oEvent) {
          const oItem = oEvent.getParameter("listItem");
          const oCtx = oItem.getBindingContext(); // default model

          const sGwsCode = oCtx.getProperty("GwsCode");
          const sGwsDesc = oCtx.getProperty("GwsDescription");

          this.sInput.setValue(sGwsCode);

          const oPModel = this.getView().getModel("PurchasedGoodsWorksServiceModel");
          const sRowPath = this.oRowContext.getPath();

          oPModel.setProperty(sRowPath + "/gwsDescription", sGwsDesc);

          this.closeGWS();
        },

        onSearchGWS: function (oEvent) {
          const sValue = oEvent.getSource().getValue().replace(/\*/g, "");

          const oFilter = new Filter({
            filters: [
              new Filter("GwsCode", FilterOperator.Contains, sValue),
              new Filter("GwsDescription", FilterOperator.Contains, sValue)
            ],
            and: false
          });

          const oList = this.byId("GWS");
          const oBinding = oList.getBinding("items");

          if (oBinding) {
            oBinding.filter(oFilter);
          }
        },
        onCertNoLiveChange: function (oEvent) {
          let sValue = oEvent.getParameter("value");

          sValue = sValue.replace(/\D/g, "");

          if (sValue.length > 5) {
            sValue = sValue.substring(0, 5);
          }

          oEvent.getSource().setValue(sValue);
        },
        _loadSheetJS: function () {
          return new Promise((resolve, reject) => {
            if (window.XLSX) {
              resolve();
              return;
            }

            const script = document.createElement("script");
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
            script.onload = () => resolve();
            script.onerror = () => reject("Failed to load XLSX library");
            document.head.appendChild(script);
          });
        },

        onExcelFileChange: async function (oEvent) {
          const oUploader = oEvent.getSource();
          const file = oEvent.getParameter("files")[0];
          if (!file) {
            return;
          }

          try {
            await this._loadSheetJS();

            const reader = new FileReader();
            reader.onload = (e) => {
              const data = e.target.result;

              const workbook = XLSX.read(data, { type: "binary" });
              const sheetName = workbook.SheetNames[0];
              const worksheet = workbook.Sheets[sheetName];

              const aExcelData = XLSX.utils.sheet_to_json(worksheet);
              this._mapExcelDataToTable(aExcelData);

              oUploader.clear();
            };

            reader.readAsBinaryString(file);

          } catch (err) {
            sap.m.MessageBox.error("Unable to load Excel parser library");
            oUploader.clear();
          }
        },


        _mapExcelDataToTable: function (aExcelData) {
          const oModel = this.getView().getModel("LCCalculationModel");
          let aTableData = oModel.getData() || [];

          aExcelData.forEach(oRow => {
            aTableData.push({
              contractName: oRow["Company Name"],
              goodsWorksServiceName: oRow["Goods/Service"],
              unit: oRow["UOM"],
              purchaseVolumePhysical: oRow["Volume"],
              actualPurchaseValue: oRow["Actual Value"],
              mi: oRow["MI"],
              rj: oRow["RJ"],
              localContentValue: oRow["Local Content Value"],
              localContentServicePerc: oRow["LC %"],
              manufacturerName: oRow["Manufacturer"],
              manufacturerBIN_IIN: oRow["BIN"],
              stKzCertificateNo: oRow["Certificate No"],
              stKzCertificateDate: oRow["Certificate Date"] ? new Date(oRow["Certificate Date"]) : null,
              gwsCodeSkp: oRow["GWS Code"],
              manufacturerRegion: oRow["Region"]
            });
          });

          oModel.setData(aTableData);
          oModel.refresh(true);
        },
        onShowInvoiceDetails: function () {

          if (!this._oInvoiceDialog) {

            Fragment.load({
              id: this.getView().getId(),
              name: "com.kpo.supplierreport.fragments.InvoiceDetails",
              controller: this
            }).then(function (oDialog) {

              this._oInvoiceDialog = oDialog;
              this.getView().addDependent(this._oInvoiceDialog);
              this._oInvoiceDialog.open();

            }.bind(this));

          } else {
            this._oInvoiceDialog.open();
          }

        },
        onCloseInvoiceDialog: function () {
          this._oInvoiceDialog.close();
        }





      }
    );
  }
);
