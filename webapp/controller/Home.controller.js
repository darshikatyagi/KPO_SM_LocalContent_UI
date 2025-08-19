sap.ui.define(
    [
        "sap/ui/core/mvc/Controller"
    ],
    function(BaseController) {
      "use strict";
  
      return BaseController.extend("com.kpo.supplierreport.controller.Home", {
        onInit: function() {
        },
        onCreateButtonPress:function(){

           this.getOwnerComponent().getRouter().navTo("ManageLocalContent");
        }
      });
    }
  );
  