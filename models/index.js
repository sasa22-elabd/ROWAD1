const { Sequelize, DataTypes } = require("sequelize");

const path = require("path");
const isMysql = /^(mysql|mariadb):/i.test(process.env.DATABASE_URL || "");

const sequelize = isMysql
  ? new Sequelize(process.env.DATABASE_URL, { dialect: "mysql", logging: false })
  : process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: "postgres",
      protocol: "postgres",
      logging: false,
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      },
    })
  : new Sequelize({
      dialect: "sqlite",
      storage: path.join(__dirname, "..", "rowad.sqlite"),
      logging: false,
    });

// =========================
// Admin
// =========================
const Admin = sequelize.define(
  "Admin",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    name: { type: DataTypes.STRING, allowNull: true },
    role: { type: DataTypes.STRING, defaultValue: "staff" }, // owner | staff
    permissions: { type: DataTypes.TEXT, allowNull: true }, // JSON
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: "admins",
    timestamps: true,
  }
);

// =========================
// Category
// =========================
const Category = sequelize.define(
  "Category",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "categories",
    timestamps: true,
  }
);

// =========================
// Product
// =========================
const Product = sequelize.define(
  "Product",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    oldPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },

    discount: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    image: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // المقاسات: [{ name, price, oldPrice }]
    sizes: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        try { return JSON.parse(this.getDataValue("sizes") || "[]"); } catch { return []; }
      },
      set(list) {
        this.setDataValue("sizes", list && list.length ? JSON.stringify(list) : null);
      },
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "products",
    timestamps: true,
  }
);
// =========================
// Article
// =========================
const Article = sequelize.define(
  "Article",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    category: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    excerpt: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    content: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },

    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    metaTitle: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    metaDescription: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    metaKeywords: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    published: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "articles",
    timestamps: true,
  }
);
// =========================
// Project
// =========================
const Project = sequelize.define(
  "Project",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    tag: {
      type: DataTypes.STRING, // مثال: "مظلات"، "أعمال معدنية"
      allowNull: true,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    image: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0, // للتحكم في ترتيب ظهور المشاريع
    },
  },
  {
    tableName: "projects",
    timestamps: true,
  }
);

// =========================
// Service
// =========================
const Service = sequelize.define(
  "Service",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    tag: {
      type: DataTypes.STRING, // مثال: "الشماسي"، "السواتر"
      allowNull: true,
    },

    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0, // للتحكم في ترتيب ظهور الخدمات
    },
  },
  {
    tableName: "services",
    timestamps: true,
  }
);
// =========================
// HeroSlide
// =========================
const HeroSlide = sequelize.define(
  "HeroSlide",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    label: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    buttonText: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    buttonLink: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    videoThumbnail: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    videoUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    videoText: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "hero_slides",
    timestamps: true,
  }
);

// =========================
// Setting
// =========================
const Setting = sequelize.define(
  "Setting",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },

    siteName: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    siteNameEn: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    phoneIntl: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    whatsapp: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    facebook: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    instagram: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    twitter: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    linkedin: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    logo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "settings",
    timestamps: true,
  }
);

// =========================
// Relationships
// =========================

Category.hasMany(Product, {
  foreignKey: "categoryId",
  onDelete: "SET NULL",
});

Product.belongsTo(Category, {
  foreignKey: "categoryId",
});

// =========================
// Exports
// =========================

const ProductImage = sequelize.define("ProductImage", {
  productId: { type: DataTypes.INTEGER, allowNull: false },
  image: { type: DataTypes.STRING, allowNull: false },
  source: { type: DataTypes.STRING },
}, { tableName: "product_images" });
sequelize.models.ProductImage = ProductImage;

module.exports = {
  sequelize,
  Admin,
  Category,
  Product,
  Article,
  Project,
  Service,
  HeroSlide,
  Setting,
};
