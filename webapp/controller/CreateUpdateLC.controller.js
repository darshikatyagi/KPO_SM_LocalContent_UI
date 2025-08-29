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
          let PurchasedGoodsWorksServiceModel = new JSONModel([]);
          this.getView().setModel(
            PurchasedGoodsWorksServiceModel,
            "PurchasedGoodsWorksServiceModel"
          );
          let ContractorEmployeesModel = new JSONModel([]);
          this.getView().setModel(
            ContractorEmployeesModel,
            "ContractorEmployeesModel"
          );

          let KPOEmployeesWKOModel = new JSONModel([]);
          this.getView().setModel(KPOEmployeesWKOModel, "KPOEmployeesWKOModel");
          let ROKCitizenModel = new JSONModel([]);
          this.getView().setModel(ROKCitizenModel, "ROKCitizenModel");
          let LCCalculationModel = new JSONModel([]);
          this.getView().setModel(LCCalculationModel, "LCCalculationModel");
        },
        fetchRecordsForAllReportBasedOnID: function (sObjectId) {
          var oModel = this.getOwnerComponent().getModel(); // ODataModel v2
          let LocalContentHeaderModel = this.getView().getModel(
            "LocalContentHeaderModel"
          );
          let PurchasedGoodsWorksServiceModel = this.getView().getModel(
            "PurchasedGoodsWorksServiceModel"
          );
          let ContractorEmployeesModel = this.getView().getModel(
            "ContractorEmployeesModel"
          );
          let KPOEmployeesWKOModel = this.getView().getModel(
            "KPOEmployeesWKOModel"
          );
          let ROKCitizenModel = this.getView().getModel("ROKCitizenModel");
          let LCCalculationModel =
            this.getView().getModel("LCCalculationModel");
          var sPath = "/LocalContentHeader_T(guid'" + sObjectId + "')";
          oModel.read(sPath, {
            urlParameters: {
              $expand: [
                "purchasedGWS",
                "lcCalculation",
                "rokCitizen",
                "contractorEmployees",
                "kpoEmployeesWKO",
              ].join(","),
            },
            success: function (oData) {
              // Create JSON models for easy binding in UI
              // var oHeaderModel = new sap.ui.model.json.JSONModel(oData);
              // this.getView().setModel(oHeaderModel, "Header");
              LocalContentHeaderModel.setData(oData);
              PurchasedGoodsWorksServiceModel.setData(oData.purchasedGWS || []);
              ContractorEmployeesModel.setData(oData.contractorEmployees || []);
              KPOEmployeesWKOModel.setData(oData.kpoEmployeesWKO || []);
              ROKCitizenModel.setData(oData.rokCitizen || []);
              LCCalculationModel.setData(oData.lcCalculation || []);
            }.bind(this),
            error: function (oError) {
              console.error("Error fetching expanded report data", oError);
            },
          });
        },
        _onCreateRouterMatched: function (oEvent) {
          this._initializeLocalModels();
        },
        _onUpdateRouterMatched: function (oEvent) {
          var sObjectId = oEvent.getParameter("arguments").param1;
          this.fetchRecordsForAllReportBasedOnID(sObjectId);
        },
        _onDisplayRouterMatched: function (oEvent) {
          var sObjectId = oEvent.getParameter("arguments").param1;
          this.fetchRecordsForAllReportBasedOnID(sObjectId);
        },
        onAddRowForPurchasedGWS: function () {
          let oNewRecordForPurchasedGWS = new PurchasedGWS();
          let PurchasedGoodsWorksServiceModel = this.getView().getModel(
            "PurchasedGoodsWorksServiceModel"
          );
          let aRecords = PurchasedGoodsWorksServiceModel.getData() || [];
          aRecords.push(oNewRecordForPurchasedGWS);
          PurchasedGoodsWorksServiceModel.setData(aRecords);
          PurchasedGoodsWorksServiceModel.refresh();
        },
        onDeleteRowForPurchasedGWS: function () {
          let oTable = this.byId("purchasedGoodsWorksServiceTable"); // Replace with your table ID
          let oSelectedIndices = oTable.getSelectedIndices();

          if (oSelectedIndices.length === 0) {
            sap.m.MessageToast.show("Please select a row to delete.");
            return;
          }

          let oModel = this.getView().getModel(
            "PurchasedGoodsWorksServiceModel"
          );
          let aRecords = oModel.getData();

          // Remove rows in reverse order to avoid index shifting
          for (let i = oSelectedIndices.length - 1; i >= 0; i--) {
            let iIndex = oSelectedIndices[i];
            aRecords.splice(iIndex, 1);
          }

          oModel.setData(aRecords);
          oModel.refresh();

          // Clear selection after delete
          oTable.clearSelection();
        },
        onSavePurchasedGWS: function () {
          let oView = this.getView();
          let oODataModel = this.getOwnerComponent().getModel(); // OData V2 model bound to CAP service
          let oParentModel = oView.getModel("LocalContentHeaderModel"); // Parent root entity
          let oChildModel = oView.getModel("PurchasedGoodsWorksServiceModel"); // Child rows table

          let oParentData = oParentModel.getData();
          let aChildRecords = oChildModel.getData();

          if (!oParentData || !oParentData.ID) {
            sap.m.MessageToast.show(
              "Parent LocalContentHeader must be created first."
            );
            return;
          }

          // Enable batching
          oODataModel.setUseBatch(true);

          // --- Save/Update Parent Root ---
          oODataModel.update(
            "/LocalContentHeader_T(guid'" + oParentData.ID + "')",
            oParentData,
            {
              groupId: "batchSave",
              success: function () {
                console.log("Parent updated");
              },
              error: function (err) {
                console.error("Error updating parent", err);
              },
            }
          );

          // --- Save Children ---
          aChildRecords.forEach(function (oChild) {
            // Ensure relation to parent is set
            oChild.parentKey_ID = oParentData.ID;

            if (!oChild.ID) {
              // New child row
              oODataModel.create("/PurchasedGoodsWorksService_T", oChild, {
                groupId: "batchSave",
                success: function () {
                  console.log("Child created");
                },
                error: function (err) {
                  console.error("Error creating child", err);
                },
              });
            } else {
              // Existing child row
              oODataModel.update(
                "/PurchasedGoodsWorksService_T(guid'" + oChild.ID + "')",
                oChild,
                {
                  groupId: "batchSave",
                  success: function () {
                    console.log("Child updated");
                  },
                  error: function (err) {
                    console.error("Error updating child", err);
                  },
                }
              );
            }
          });

          // --- Submit all in ONE $batch ---
          oODataModel.submitChanges({
            groupId: "batchSave",
            success: function () {
              sap.m.MessageToast.show("Parent + Children saved successfully.");
              oParentModel.refresh(true);
              oChildModel.refresh(true);
            },
            error: function (err) {
              sap.m.MessageToast.show("Error saving data.");
              console.error(err);
            },
          });
        },
      }
    );
  }
);
