"""Tests for the plugin system."""

from fastapi import FastAPI

from plugins import PluginBase, PluginManifest, register_plugins


class _SamplePlugin(PluginBase):
    """Sample plugin for testing."""

    def __init__(self):
        super().__init__(
            PluginManifest(
                name="sample-plugin",
                version="1.0.0",
                description="Test plugin",
                premium=False,
                feature_flags=["feature_flag_sample"],
            )
        )

    def register_routes(self, app: FastAPI) -> None:
        @app.get("/plugin/sample")
        def sample():
            return {"plugin": "sample"}


def test_plugin_manifest():
    m = PluginManifest(
        name="test", version="1.0", description="d", premium=True
    )
    assert m.name == "test"
    assert m.version == "1.0"
    assert m.description == "d"
    assert m.premium is True


def test_register_plugins():
    app = FastAPI()
    plugins = register_plugins(app)
    assert isinstance(plugins, list)


def test_plugin_base_feature_flags():
    plugin = _SamplePlugin()
    flags = plugin.get_feature_flags()
    assert flags["feature_flag_sample"] is False
