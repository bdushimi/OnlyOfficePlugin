(function(window){

    window.Asc.plugin.init = function(data)
    {
        console.log('=== CODE.JS PLUGIN INIT ===');
        console.log('Init data:', data);
        console.log('Plugin context (this):', this);
    };

    window.Asc.plugin.button = function(id)
    {
        console.log('Plugin button called with id:', id);
    };

    // Listen for messages from the plugin UI (index.html)
    window.Asc.plugin.onExternalPluginMessage = function(data)
    {
        console.log('=== RECEIVED MESSAGE FROM UI ===');
        console.log('Message data:', data);
        
        switch (data.type)
        {
            case "insertText":
            {
                console.log('🔄 Inserting text via callCommand:', data.text);
                Asc.scope.text = data.text; // export variable to plugin scope
                this.callCommand(function() {
                    var oDocument = Api.GetDocument();
                    var oParagraph = Api.CreateParagraph();
                    oParagraph.AddText(Asc.scope.text);
                    oDocument.InsertContent([oParagraph]);
                }, false);
                
                console.log('✅ Text insertion command sent');
                break;
            }
            case "close":
            {
                this.executeCommand("close", "");
                break;
            }
        }
    };

})(window);