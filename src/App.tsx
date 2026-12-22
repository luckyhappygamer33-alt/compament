import { selectActiveEditor, useEditorStore } from "./store/editorStore";

import CanvasArea from "./components/CanvasArea/CanvasArea";
import { EditorTabBar } from "./components/EditorTabBar/EditorTabBar";
import ElementsTab from "./components/ElementsTab/ElementsTab";
import LayersTab, { AddLayerButton } from "./components/LayersTab/LayersTab";
import NewProjectModal from "./components/NewProjectModal/NewProjectModal";
import Panel from "./components/Panel/Panel";
import PropertiesTab from "./components/PropertiesTab/PropertiesTab";
import TabContainer from "./components/TabContainer/TabContainer";
import Topbar from "./components/Topbar/Topbar";

import "./App.css";

export default function App() {
  // artboardSize is null until initProject is called
  // that's our signal to show the modal
  const activeEditor = useEditorStore(selectActiveEditor);
  // const activeEditorId = useEditorStore((state) => state.activeEditorId);
  // const editors = useEditorStore((state) => state.editors);

  // const createEditor = useEditorStore((state) => state.createEditor);
  // const setActiveEditor = useEditorStore((state) => state.setActiveEditor);

  const hasProject = activeEditor !== null;

  return (
    <div className="app">
      {/* Modal sits on top of everything until a project is created */}
      {!hasProject && <NewProjectModal />}

      <Topbar />
      <EditorTabBar />
      <div className="app-body">
        <Panel side="left">
          <TabContainer id="properties" label="Properties">
            <PropertiesTab />
          </TabContainer>
        </Panel>

        <CanvasArea />

        <Panel side="right">
          <TabContainer
            id="layers"
            label="Layers"
            headerActions={<AddLayerButton />}
            children={<LayersTab />}
          ></TabContainer>

          <TabContainer id="elements" label="Elements">
            <ElementsTab />
          </TabContainer>
        </Panel>
      </div>
    </div>
  );
}
